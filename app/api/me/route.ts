import { NextResponse } from "next/server";
import { currentUser, enabledProviders } from "@/lib/auth";
import { getUserInfo } from "@/lib/score_store";
import { badgeCode } from "@/lib/signup/badge";

export const dynamic = "force-dynamic";

/**
 * GET /api/me : 로그인 상태 + 계정 최고 기록 + 켜진 로그인 제공자
 * { providers: ["google","kakao"], user: null }
 * { providers: [...], user: { name, image, provider, linked }, best_score, badge: { code, image } | null }
 */
export async function GET() {
  const providers = enabledProviders();
  const user = await currentUser();
  let best: number | null = null;
  let badge: { code: string; image: string } | null = null;
  if (user?.id != null) {
    try {
      const info = await getUserInfo(user.id);
      best = info?.best ?? null;
      if (info) badge = { code: badgeCode(user.id), image: `/api/badge?no=${user.id}&d=${info.joinedAt.slice(0, 10)}` };
    } catch (e) {
      console.error(e);
    }
  }
  return NextResponse.json(
    {
      providers,
      user: user ? { name: user.name, image: user.image, provider: user.provider, linked: user.id != null } : null,
      best_score: best,
      badge,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
