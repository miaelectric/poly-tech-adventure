// 처음 가입한 사용자에게 뱃지 메일을 보내고, 구글 시트와 노션 데이터베이스 명단에 추가한다.
// 둘 다 실패해도 로그인은 그대로 진행된다(로그만 남김).
import { markBadgeMailed } from "@/lib/score_store";
import { badgeCode } from "./badge";
import { sendBadgeMail } from "./mailer";
import { appendSignup } from "./sheet";
import { appendSignupNotion } from "./notion";

export async function onSignup(u: { id: number; createdAt: string; provider: string; name: string | null; email: string | null }) {
  let mailed = false;
  if (u.email) {
    try {
      // 중복 발송 방지 표시를 먼저 잡고 보낸다
      if (await markBadgeMailed(u.id)) mailed = await sendBadgeMail(u.email, u.name, u.id, u.createdAt);
    } catch (e) {
      console.error("badge mail failed", e);
    }
  }
  const row = { createdAt: u.createdAt, badge: badgeCode(u.id), provider: u.provider, name: u.name, email: u.email, userId: u.id, mailed };
  // 시트와 노션은 서로 상관없이 따로 기록한다(한쪽이 실패해도 다른 쪽은 남는다)
  const [sheet, notion] = await Promise.allSettled([appendSignup(row), appendSignupNotion(row)]);
  if (sheet.status === "rejected") console.error("signup sheet failed", sheet.reason);
  if (notion.status === "rejected") console.error("signup notion failed", notion.reason);
}
