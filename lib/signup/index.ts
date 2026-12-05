// 로그인할 때 아직 안 한 가입 후속 작업을 처리한다(처음 가입한 사람과, 이 기능 전에 가입한 사람 모두).
//  1) 가입 뱃지 메일: 이메일이 있고 Resend 키가 있을 때 한 번만
//  2) 가입자 명단: 구글 시트·노션 중 켜진 곳에 한 번만
// 실패하면 표시를 지워 다음 로그인 때 다시 시도한다. 어떤 경우에도 로그인은 그대로 진행된다.
import { claimSignupTask, releaseSignupTask } from "@/lib/score_store";
import { badgeCode } from "./badge";
import { mailEnabled, sendBadgeMail } from "./mailer";
import { appendSignup, sheetEnabled } from "./sheet";
import { appendSignupNotion, notionEnabled } from "./notion";

export interface LoginInfo {
  id: number;
  createdAt: string;
  provider: string;
  name: string | null;
  email: string | null;
  /** 이미 뱃지 메일을 보냈는지 / 명단에 적었는지 (DB 값) */
  mailed: boolean;
  listed: boolean;
}

/** 할 일이 남아 있는지 (없으면 DB에 다시 묻지 않는다) */
export function hasSignupWork(u: LoginInfo) {
  const mailTodo = !u.mailed && Boolean(u.email) && mailEnabled();
  const listTodo = !u.listed && (sheetEnabled() || notionEnabled());
  return mailTodo || listTodo;
}

export async function onLogin(u: LoginInfo) {
  let mailed = u.mailed;
  if (!u.mailed && u.email && mailEnabled() && (await claimSignupTask(u.id, "badge_mailed_at"))) {
    try {
      mailed = await sendBadgeMail(u.email, u.name, u.id, u.createdAt);
    } catch (e) {
      console.error("badge mail failed", e);
      await releaseSignupTask(u.id, "badge_mailed_at").catch(() => {});
    }
  }
  if (!u.listed && (sheetEnabled() || notionEnabled()) && (await claimSignupTask(u.id, "signup_listed_at"))) {
    const row = { createdAt: u.createdAt, badge: badgeCode(u.id), provider: u.provider, name: u.name, email: u.email, userId: u.id, mailed };
    // 시트와 노션은 따로 기록한다. 켜진 곳이 모두 실패했을 때만 다음에 다시 시도한다
    const [sheet, notion] = await Promise.allSettled([appendSignup(row), appendSignupNotion(row)]);
    if (sheet.status === "rejected") console.error("signup sheet failed", sheet.reason);
    if (notion.status === "rejected") console.error("signup notion failed", notion.reason);
    const ok = (sheet.status === "fulfilled" && sheet.value) || (notion.status === "fulfilled" && notion.value);
    if (!ok) await releaseSignupTask(u.id, "signup_listed_at").catch(() => {});
  }
}
