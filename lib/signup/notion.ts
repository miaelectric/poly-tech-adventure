// 가입자 명단을 노션 데이터베이스에도 한 줄씩 추가 (Notion API, 패키지 없이 fetch)
// 필요한 환경 변수: NOTION_TOKEN (내부 통합 토큰), NOTION_SIGNUP_DB (데이터베이스 ID, 통합에 '연결' 해 둘 것)
// 데이터베이스 속성(이름·유형을 그대로 맞춘다):
//   이름(제목) | 뱃지(텍스트) | 제공자(선택) | 이메일(이메일) | user_id(숫자) | 가입 시각(날짜) | 메일 발송(체크박스)
import type { SignupRow } from "./sheet";

const env = (k: string) => process.env[k]?.trim() || "";

export function notionEnabled() {
  return Boolean(env("NOTION_TOKEN") && env("NOTION_SIGNUP_DB"));
}

export async function appendSignupNotion(r: SignupRow): Promise<boolean> {
  if (!notionEnabled()) return false;
  const res = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("NOTION_TOKEN")}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({
      parent: { database_id: env("NOTION_SIGNUP_DB") },
      properties: {
        이름: { title: [{ text: { content: r.name || "(이름 없음)" } }] },
        뱃지: { rich_text: [{ text: { content: r.badge } }] },
        제공자: { select: { name: r.provider } },
        이메일: { email: r.email || null },
        user_id: { number: r.userId },
        "가입 시각": { date: { start: r.createdAt } },
        "메일 발송": { checkbox: r.mailed },
      },
    }),
  });
  if (!res.ok) throw new Error(`Notion ${res.status}: ${await res.text()}`);
  return true;
}
