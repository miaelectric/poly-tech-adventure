// 구글·카카오 로그인 (next-auth v4, JWT 세션). docs/TRD.md §7
//
// - 로그인은 선택이다. 게스트도 지금처럼 플레이할 수 있다.
// - 로그인하면 poly_tech_users에 계정을 만들고(이메일·사진은 저장하지 않음),
//   그 상태로 등록한 기록에 user_id를 붙이고 계정 최고 기록(best_score)을 갱신한다.
// - 키가 설정된 제공자만 켜진다. 둘 다 없으면 로그인 버튼이 나오지 않는다.
import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import KakaoProvider from "next-auth/providers/kakao";
import { after } from "next/server";
import { upsertUser } from "@/lib/score_store";
import { hasSignupWork, onLogin } from "@/lib/signup";

export type LoginProvider = "google" | "kakao";

const env = (k: string) => process.env[k]?.trim() || "";

/** 키가 설정된 제공자 목록 (화면에 보여 줄 로그인 버튼) */
export function enabledProviders(): LoginProvider[] {
  const list: LoginProvider[] = [];
  if (env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET")) list.push("google");
  if (env("KAKAO_CLIENT_ID")) list.push("kakao");
  return list;
}

// 카카오 이메일은 동의항목 '카카오계정(이메일)'을 켠 앱(비즈 앱)에서만 받을 수 있어 KAKAO_EMAIL=1일 때만 요청한다
function kakaoScope() {
  return env("KAKAO_EMAIL") === "1" ? "profile_nickname account_email" : "profile_nickname";
}

function providers() {
  const list = [];
  if (env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET")) {
    list.push(
      GoogleProvider({
        clientId: env("GOOGLE_CLIENT_ID"),
        clientSecret: env("GOOGLE_CLIENT_SECRET"),
        // 이메일은 가입 뱃지 메일 발송과 가입자 명단(구글 시트)에만 쓰고 DB에는 저장하지 않는다
        authorization: { params: { scope: "openid profile email" } },
      }),
    );
  }
  if (env("KAKAO_CLIENT_ID")) {
    list.push(
      KakaoProvider({
        // 카카오 REST API 키. Client Secret을 켜지 않았다면 비워 둬도 된다.
        clientId: env("KAKAO_CLIENT_ID"),
        clientSecret: env("KAKAO_CLIENT_SECRET"),
        authorization: { url: "https://kauth.kakao.com/oauth/authorize", params: { scope: kakaoScope() } },
        // Client Secret을 안 쓰면 client_id만 보내는 방식으로 토큰을 받는다
        ...(env("KAKAO_CLIENT_SECRET") ? {} : { client: { token_endpoint_auth_method: "none" } }),
      }),
    );
  }
  return list;
}

export const authOptions: NextAuthOptions = {
  providers: providers(),
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  // 로그인 화면은 따로 만들지 않고 게임 시작 화면의 버튼에서 바로 제공자로 보낸다
  pages: { signIn: "/play", error: "/play" },
  callbacks: {
    async jwt({ token, account, user }) {
      // 처음 로그인할 때만 account가 들어온다
      if (account) {
        token.provider = account.provider;
        token.uid = undefined;
        try {
          const u = await upsertUser({
            provider: account.provider,
            providerAccountId: account.providerAccountId,
            displayName: user?.name ?? null,
          });
          token.uid = u.id;
          // 뱃지 메일·가입자 명단: 아직 안 한 게 있으면(기존 가입자 포함) 응답을 보낸 뒤에 처리한다
          const info = { id: u.id, createdAt: u.createdAt, provider: account.provider, name: user?.name ?? null, email: user?.email ?? null, mailed: u.mailed, listed: u.listed };
          if (hasSignupWork(info)) after(() => onLogin(info));
        } catch (e) {
          // 저장소가 없어도 로그인 자체는 되게 한다(기록 연결만 빠짐)
          console.error("upsertUser failed", e);
        }
      }
      // 이메일은 첫 로그인 때 메일·시트에만 쓰고 토큰에는 남기지 않는다
      delete token.email;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.uid === "number" ? token.uid : null;
        session.user.provider = (token.provider as LoginProvider | undefined) ?? null;
        // 이메일은 세션(쿠키)에 실어 보내지 않는다
        session.user.email = null;
      }
      return session;
    },
  },
};

/** 서버에서 현재 로그인 사용자 (없으면 null) */
export async function currentUser() {
  const s = await getServerSession(authOptions);
  if (!s?.user) return null;
  return { id: s.user.id ?? null, name: s.user.name ?? null, image: s.user.image ?? null, provider: s.user.provider ?? null };
}
