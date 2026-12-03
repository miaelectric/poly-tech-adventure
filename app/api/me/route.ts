import { NextResponse } from "next/server";
import { currentUser, enabledProviders } from "@/lib/auth";
import { getUserBest } from "@/lib/score_store";

export const dynamic = "force-dynamic";

/**
 * GET /api/me : 로그인 상태 + 계정 최고 기록 + 켜진 로그인 제공자
 * { providers: ["google","kakao"], user: null }
 * { providers: [...], user: { name, image, provider, linked }, best_score }
 */
export async function GET() {
  const providers = enabledProviders();
  const user = await currentUser();
  let best: number | null = null;
  if (user?.id != null) {
    try {
      best = await getUserBest(user.id);
    } catch (e) {
      console.error(e);
    }
  }
  return NextResponse.json(
    {
      providers,
      user: user ? { name: user.name, image: user.image, provider: user.provider, linked: user.id != null } : null,
      best_score: best,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
