// 점수 저장소 — DB 접근은 이 파일 한 곳에서만 한다. (docs/TRD.md §5)
//
// - DATABASE_URL 있음      → Neon Postgres (@neondatabase/serverless)
// - 없음 + 개발 모드        → 메모리 저장소 (서버 재시작 시 초기화, 파일에 저장하지 않음)
// - 없음 + 운영 모드        → StoreUnavailableError (API는 503)
import { randomUUID } from "node:crypto";
import { neon, Pool } from "@neondatabase/serverless";
import { TOP_N, checkPlayTime } from "./game_rules.js";

/** @typedef {{ id: number, player_name: string, score: number, character_id: string, created_at: string }} ScoreRow */
/**
 * @typedef {{ ok: true, id: number, rank: number }
 *   | { ok: false, reason: "game_not_found" | "already_submitted" | "too_fast" | "expired" }} SubmitResult
 */

export class StoreUnavailableError extends Error {
  constructor() {
    super("DATABASE_URL이 설정되지 않아 랭킹 저장소를 사용할 수 없습니다.");
    this.name = "StoreUnavailableError";
  }
}

function dbUrl() {
  const url = process.env.DATABASE_URL ?? "";
  return /^postgres(ql)?:\/\//.test(url) ? url : null;
}

/** @returns {"db" | "memory" | "unavailable"} */
export function storeMode() {
  if (dbUrl()) return "db";
  return process.env.NODE_ENV === "production" ? "unavailable" : "memory";
}

function requireMode() {
  const m = storeMode();
  if (m === "unavailable") throw new StoreUnavailableError();
  return m;
}

// ---------- 메모리 저장소 (개발 전용) ----------
/** @typedef {{ id: number, provider: string, providerAccountId: string, displayName: string | null, bestScore: number }} UserRow */
/** @type {{ __polyTechMem?: { games: Map<string, { startedAt: number, submittedAt: number | null }>, scores: (ScoreRow & { game_id: string, user_id: number | null })[], seq: number, users: UserRow[] } }} */
const g = /** @type {any} */ (globalThis);
const mem = (g.__polyTechMem ??= { games: new Map(), scores: [], seq: 0, users: [] });
mem.users ??= [];

/** 점수 내림차순, 동점이면 먼저 달성(created_at, id 오름차순) */
function compare(/** @type {ScoreRow} */ a, /** @type {ScoreRow} */ b) {
  return b.score - a.score || a.created_at.localeCompare(b.created_at) || a.id - b.id;
}

// ---------- 공개 API ----------

/** 새 게임 세션 발급 */
export async function createGame() {
  const m = requireMode();
  const gameId = randomUUID();
  if (m === "memory") {
    mem.games.set(gameId, { startedAt: Date.now(), submittedAt: null });
    return { gameId };
  }
  const sql = neon(/** @type {string} */ (dbUrl()));
  await sql`INSERT INTO poly_tech_games (game_id) VALUES (${gameId})`;
  return { gameId };
}

/**
 * 명예의 전당 TOP N
 * @returns {Promise<ScoreRow[]>}
 */
export async function getTopScores(limit = TOP_N) {
  const m = requireMode();
  if (m === "memory") {
    return [...mem.scores].sort(compare).slice(0, limit).map(({ game_id: _omit, user_id: _uid, ...row }) => row);
  }
  const sql = neon(/** @type {string} */ (dbUrl()));
  const rows = await sql`
    SELECT id, player_name, score, character_id, created_at
    FROM poly_tech_scores
    ORDER BY score DESC, created_at ASC, id ASC
    LIMIT ${limit}
  `;
  return /** @type {ScoreRow[]} */ (rows);
}

/**
 * 점수 등록 (POST /api/scores 처리 3~8단계). 입력 형식 검증(1~2단계)은 호출 전에 끝나 있어야 한다.
 *   3. 트랜잭션 시작 + game_id 단위 잠금 (pg_advisory_xact_lock) → 같은 게임의 동시 등록 직렬화
 *   4. game_id 조회 (없으면 game_not_found)
 *   5. 이미 제출된 게임인지 확인 (already_submitted)
 *   6. 플레이 시간 검증 — DB 시계 기준 경과 시간 (too_fast / expired)
 *   7. 점수 INSERT + 게임 제출 시각 기록
 *   8. 순위 계산 후 COMMIT
 *   (로그인 상태면 user_id를 함께 저장하고 poly_tech_users.best_score를 갱신)
 * @param {{ gameId: string, playerName: string, characterId: string, score: number, userId?: number | null }} input
 * @returns {Promise<SubmitResult>}
 */
export async function submitScore({ gameId, playerName, characterId, score, userId = null }) {
  const m = requireMode();

  if (m === "memory") {
    // 단일 스레드 이벤트 루프라 await 없이 처리하면 원자적
    const game = mem.games.get(gameId);
    if (!game) return { ok: false, reason: "game_not_found" };
    if (game.submittedAt !== null) return { ok: false, reason: "already_submitted" };
    const time = checkPlayTime(score, Date.now() - game.startedAt);
    if (time !== "ok") return { ok: false, reason: time };
    game.submittedAt = Date.now();
    const user = userId === null ? undefined : mem.users.find((u) => u.id === userId);
    const row = { id: ++mem.seq, player_name: playerName, score, character_id: characterId, created_at: new Date().toISOString(), game_id: gameId, user_id: user ? user.id : null };
    mem.scores.push(row);
    if (user) user.bestScore = Math.max(user.bestScore, score);
    const rank = mem.scores.filter((s) => s.score >= score).length;
    return { ok: true, id: row.id, rank };
  }

  const pool = new Pool({ connectionString: /** @type {string} */ (dbUrl()) });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`poly_tech:${gameId}`]);

    const found = await client.query(
      `SELECT submitted_at, EXTRACT(EPOCH FROM (now() - started_at)) * 1000 AS elapsed_ms
       FROM poly_tech_games WHERE game_id = $1 FOR UPDATE`,
      [gameId],
    );
    if (found.rowCount === 0) { await client.query("ROLLBACK"); return { ok: false, reason: "game_not_found" }; }
    const game = found.rows[0];
    if (game.submitted_at !== null) { await client.query("ROLLBACK"); return { ok: false, reason: "already_submitted" }; }

    const time = checkPlayTime(score, Number(game.elapsed_ms));
    if (time !== "ok") { await client.query("ROLLBACK"); return { ok: false, reason: time }; }

    const ins = await client.query(
      `INSERT INTO poly_tech_scores (player_name, score, character_id, game_id, user_id)
       VALUES ($1, $2, $3, $4, (SELECT id FROM poly_tech_users WHERE id = $5)) RETURNING id`,
      [playerName, score, characterId, gameId, userId],
    );
    if (userId !== null) {
      await client.query("UPDATE poly_tech_users SET best_score = GREATEST(best_score, $2) WHERE id = $1", [userId, score]);
    }
    await client.query("UPDATE poly_tech_games SET submitted_at = now() WHERE game_id = $1", [gameId]);

    // 새 기록은 동점자 중 가장 늦으므로, 자기보다 같거나 높은 기록 수 = 내 순위
    const ranked = await client.query("SELECT COUNT(*)::int AS rank FROM poly_tech_scores WHERE score >= $1", [score]);
    await client.query("COMMIT");
    return { ok: true, id: ins.rows[0].id, rank: ranked.rows[0].rank };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    // 잠금을 우회한 중복(유니크 인덱스 위반)도 중복 제출로 처리
    if (e && typeof e === "object" && "code" in e && e.code === "23505") return { ok: false, reason: "already_submitted" };
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

// ---------- 로그인 사용자 (next-auth, lib/auth.ts) ----------

/**
 * 로그인할 때마다 호출: 계정이 없으면 만들고, 있으면 표시 이름과 마지막 로그인 시각을 갱신한다.
 * @param {{ provider: string, providerAccountId: string, displayName: string | null }} input
 * @returns {Promise<{ id: number, created: boolean, createdAt: string, mailed: boolean, listed: boolean }>}
 */
export async function upsertUser({ provider, providerAccountId, displayName }) {
  const m = requireMode();
  const name = displayName ? displayName.slice(0, 50) : null;
  if (m === "memory") {
    let u = mem.users.find((x) => x.provider === provider && x.providerAccountId === providerAccountId);
    let created = false;
    if (!u) {
      mem.users.push((u = { id: mem.users.length + 1, provider, providerAccountId, displayName: name, bestScore: 0, createdAt: new Date().toISOString() }));
      created = true;
    } else u.displayName = name ?? u.displayName;
    return { id: u.id, created, createdAt: u.createdAt, mailed: Boolean(u.badge_mailed_at), listed: Boolean(u.signup_listed_at) };
  }
  const sql = neon(/** @type {string} */ (dbUrl()));
  const rows = await sql`
    INSERT INTO poly_tech_users (provider, provider_account_id, display_name)
    VALUES (${provider}, ${providerAccountId}, ${name})
    ON CONFLICT (provider, provider_account_id)
    DO UPDATE SET display_name = COALESCE(EXCLUDED.display_name, poly_tech_users.display_name), last_login_at = now()
    RETURNING id, created_at, (xmax = 0) AS created, badge_mailed_at IS NOT NULL AS mailed, signup_listed_at IS NOT NULL AS listed
  `;
  const r = rows[0];
  return { id: Number(r.id), created: Boolean(r.created), createdAt: new Date(r.created_at).toISOString(), mailed: Boolean(r.mailed), listed: Boolean(r.listed) };
}

/**
 * 가입 후속 작업(뱃지 메일 / 명단 기록)을 맡는다. 아직 안 한 경우에만 true (동시 로그인에도 한 번만 실행)
 * @param {number} userId
 * @param {"badge_mailed_at" | "signup_listed_at"} field
 * @returns {Promise<boolean>}
 */
export async function claimSignupTask(userId, field) {
  const m = requireMode();
  if (m === "memory") {
    const u = mem.users.find((x) => x.id === userId);
    if (!u || u[field]) return false;
    u[field] = new Date().toISOString();
    return true;
  }
  const sql = neon(/** @type {string} */ (dbUrl()));
  const rows =
    field === "badge_mailed_at"
      ? await sql`UPDATE poly_tech_users SET badge_mailed_at = now() WHERE id = ${userId} AND badge_mailed_at IS NULL RETURNING id`
      : await sql`UPDATE poly_tech_users SET signup_listed_at = now() WHERE id = ${userId} AND signup_listed_at IS NULL RETURNING id`;
  return rows.length > 0;
}

/**
 * 맡았던 작업이 실패하면 표시를 지워 다음 로그인 때 다시 시도하게 한다
 * @param {number} userId
 * @param {"badge_mailed_at" | "signup_listed_at"} field
 */
export async function releaseSignupTask(userId, field) {
  const m = requireMode();
  if (m === "memory") {
    const u = mem.users.find((x) => x.id === userId);
    if (u) u[field] = null;
    return;
  }
  const sql = neon(/** @type {string} */ (dbUrl()));
  if (field === "badge_mailed_at") await sql`UPDATE poly_tech_users SET badge_mailed_at = NULL WHERE id = ${userId}`;
  else await sql`UPDATE poly_tech_users SET signup_listed_at = NULL WHERE id = ${userId}`;
}

/**
 * 계정에 저장된 최고 기록 (없는 계정이면 null)
 * @param {number} userId
 * @returns {Promise<number | null>}
 */
export async function getUserBest(userId) {
  return (await getUserInfo(userId))?.best ?? null;
}

/**
 * 계정 최고 기록 + 가입일(가입 뱃지 발급일). 없는 계정이면 null
 * @param {number} userId
 * @returns {Promise<{ best: number, joinedAt: string } | null>}
 */
export async function getUserInfo(userId) {
  const m = requireMode();
  if (m === "memory") {
    const u = mem.users.find((x) => x.id === userId);
    return u ? { best: u.bestScore, joinedAt: u.createdAt ?? new Date().toISOString() } : null;
  }
  const sql = neon(/** @type {string} */ (dbUrl()));
  const rows = await sql`SELECT best_score, created_at FROM poly_tech_users WHERE id = ${userId}`;
  return rows.length ? { best: Number(rows[0].best_score), joinedAt: new Date(rows[0].created_at).toISOString() } : null;
}
