// 가입 뱃지: 번호는 poly_tech_users.id, 발급일은 계정 생성일.
// 이미지는 /api/badge?no=<번호>&d=<YYYY-MM-DD> (PNG, 메일에도 그대로 쓴다)

export const BADGE_TITLE = "물류 센터 신입 요원";

export function badgeCode(no: number) {
  return `PT-${String(no).padStart(4, "0")}`;
}

export function siteUrl() {
  return (process.env.NEXTAUTH_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
}

export function badgeImageUrl(no: number, issuedAt: string) {
  return `${siteUrl()}/api/badge?no=${no}&d=${issuedAt.slice(0, 10)}`;
}

/** 로봇 캐릭터 이미지 (뱃지·랜딩 로고 공용). 실제 이미지를 받으면 이 경로만 바꾼다 */
export const ROBOT_SRC = "/brand/robot.svg";
