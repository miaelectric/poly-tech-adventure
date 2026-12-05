// 가입 뱃지 메일 (Resend REST API, 패키지 없이 fetch)
// 필요한 환경 변수: RESEND_API_KEY, MAIL_FROM (예: "폴리의 테크 모험 <badge@인증한도메인>")
// 키가 없으면 보내지 않고 false를 돌려준다.
import { BADGE_TITLE, badgeCode, badgeImageUrl, siteUrl } from "./badge";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function mailEnabled() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.MAIL_FROM?.trim());
}

export function badgeMailHtml(name: string | null, no: number, issuedAt: string) {
  const who = esc(name || "요원");
  const code = badgeCode(no);
  return `<!doctype html><html><body style="margin:0;background:#0B1120;font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#e2e8f0">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0B1120;padding:24px 0"><tr><td align="center">
<table width="420" cellpadding="0" cellspacing="0" style="max-width:420px;background:#111a2e;border:1px solid #06B6D4;border-radius:16px;padding:24px">
<tr><td align="center" style="font-size:20px;font-weight:bold;color:#67e8f9">폴리의 테크 모험</td></tr>
<tr><td align="center" style="padding:12px 0 4px;font-size:16px">${who}님, 가입을 환영해요!</td></tr>
<tr><td align="center" style="font-size:13px;color:#94a3b8">「${BADGE_TITLE}」 뱃지가 발급되었어요.</td></tr>
<tr><td align="center" style="padding:16px 0"><img src="${badgeImageUrl(no, issuedAt)}" width="320" height="320" alt="가입 뱃지 ${code}" style="display:block;border-radius:16px"></td></tr>
<tr><td align="center" style="font-size:13px;color:#cbd5e1">뱃지 번호 <b style="color:#F59E0B">${code}</b> · 발급일 ${issuedAt.slice(0, 10)}</td></tr>
<tr><td align="center" style="padding-top:20px"><a href="${siteUrl()}/play" style="display:inline-block;background:#06B6D4;color:#0B1120;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:12px">게임하러 가기</a></td></tr>
<tr><td align="center" style="padding-top:20px;font-size:11px;color:#64748b">로그인한 계정의 이메일로 한 번만 보내는 안내 메일입니다. <a href="${siteUrl()}/privacy" style="color:#64748b">개인정보처리방침</a></td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendBadgeMail(to: string, name: string | null, no: number, issuedAt: string): Promise<boolean> {
  if (!mailEnabled()) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM!.trim(),
      to: [to],
      subject: `[폴리의 테크 모험] 가입 뱃지 ${badgeCode(no)}가 발급되었어요`,
      html: badgeMailHtml(name, no, issuedAt),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return true;
}
