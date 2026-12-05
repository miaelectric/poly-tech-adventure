// 가입자 명단을 구글 시트에 한 줄씩 추가 (서비스 계정, 패키지 없이 fetch + node:crypto)
// 필요한 환경 변수:
//   GOOGLE_SHEET_ID              시트 주소의 /d/<여기>/ 부분
//   GOOGLE_SHEET_RANGE           (선택) 기본 "가입자!A:G"
//   GOOGLE_SA_EMAIL              서비스 계정 이메일 (시트를 이 주소에 '편집자'로 공유)
//   GOOGLE_SA_PRIVATE_KEY        서비스 계정 JSON의 private_key (\n 이스케이프 그대로 넣어도 됨)
// 열 순서: 가입 시각 | 뱃지 번호 | 제공자 | 이름 | 이메일 | user_id | 메일 발송
import { createSign } from "node:crypto";

const env = (k: string) => process.env[k]?.trim() || "";

export function sheetEnabled() {
  return Boolean(env("GOOGLE_SHEET_ID") && env("GOOGLE_SA_EMAIL") && env("GOOGLE_SA_PRIVATE_KEY"));
}

const b64url = (s: string | Buffer) => Buffer.from(s).toString("base64url");

let cached: { token: string; exp: number } | null = null;

async function accessToken() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: env("GOOGLE_SA_EMAIL"),
      scope: "https://www.googleapis.com/auth/spreadsheets",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const key = env("GOOGLE_SA_PRIVATE_KEY").replace(/\n/g, "\n");
  const sig = createSign("RSA-SHA256").update(`${head}.${claim}`).sign(key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${sig}` }),
  });
  if (!res.ok) throw new Error(`Google token ${res.status}: ${await res.text()}`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}

export interface SignupRow {
  createdAt: string;
  badge: string;
  provider: string;
  name: string | null;
  email: string | null;
  userId: number;
  mailed: boolean;
}

export async function appendSignup(r: SignupRow): Promise<boolean> {
  if (!sheetEnabled()) return false;
  const range = encodeURIComponent(env("GOOGLE_SHEET_RANGE") || "가입자!A:G");
  const kst = new Date(new Date(r.createdAt).getTime() + 9 * 3600_000).toISOString().replace("T", " ").slice(0, 19);
  // 수식 주입 방지: '=' '+' '-' '@'로 시작하는 값은 앞에 ' 를 붙인다
  const safe = (v: string | null) => (v && /^[=+\-@]/.test(v) ? `'${v}` : (v ?? ""));
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${env("GOOGLE_SHEET_ID")}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ values: [[kst, r.badge, r.provider, safe(r.name), safe(r.email), r.userId, r.mailed ? "Y" : "N"]] }),
    },
  );
  if (!res.ok) throw new Error(`Sheets ${res.status}: ${await res.text()}`);
  return true;
}
