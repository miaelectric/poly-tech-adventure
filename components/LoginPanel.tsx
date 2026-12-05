"use client";

import { signIn, signOut } from "next-auth/react";
import type { LoginProvider } from "@/lib/auth";

export interface Account {
  providers: LoginProvider[];
  user: { name: string | null; image: string | null; provider: LoginProvider | null; linked: boolean } | null;
  best_score: number | null;
  /** 가입 뱃지 (로그인·기록 연결된 계정만) */
  badge?: { code: string; image: string } | null;
}

const LABEL: Record<LoginProvider, string> = { google: "구글", kakao: "카카오" };

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="w-4 h-4" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function KakaoMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden>
      <path fill="#191919" d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.3 4.7 6.6l-1 3.6c-.1.3.3.6.6.4l4.3-2.8c.5.1.9.1 1.4.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3z" />
    </svg>
  );
}

/** 시작 화면 로그인 카드: 게스트면 구글·카카오 버튼, 로그인 상태면 계정 표시와 로그아웃 */
export default function LoginPanel({ account }: { account: Account | null }) {
  if (!account || (!account.user && account.providers.length === 0)) return null;

  if (account.user) {
    const u = account.user;
    return (
      <div className="rounded-2xl border border-cyan-500/40 bg-slate-900/80 p-3 flex items-center gap-3">
        {account.badge ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={account.badge.image} alt={`가입 뱃지 ${account.badge.code}`} title={`가입 뱃지 ${account.badge.code}`} className="w-11 h-11 rounded-full shrink-0" />
        ) : (
          <span className="w-9 h-9 rounded-full grid place-items-center text-lg shrink-0" style={{ background: u.provider === "kakao" ? "#FEE500" : "#fff" }}>
            {u.provider === "kakao" ? <KakaoMark /> : <GoogleMark />}
          </span>
        )}
        <span className="flex-1 min-w-0">
          <span className="block truncate text-sm text-slate-100">{u.name ?? "로그인 사용자"}</span>
          <span className="block text-[11px] text-slate-400">
            {u.provider ? `${LABEL[u.provider]} 계정` : "계정"}
            {account.badge && <span className="text-amber-300"> · 뱃지 {account.badge.code}</span>} ·{" "}
            {u.linked ? <span className="text-cyan-300">기록이 계정에 저장돼요</span> : <span className="text-amber-300">지금은 기록 연결을 못 해요</span>}
          </span>
        </span>
        <button
          type="button"
          onClick={() => void signOut({ callbackUrl: "/play" })}
          className="shrink-0 h-8 px-3 rounded-lg border border-slate-600 text-xs text-slate-300 hover:border-slate-400 active:scale-95 transition"
        >
          로그아웃
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-3">
      <p className="text-xs text-slate-300 mb-2">
        🔑 로그인하면 기록과 해금이 계정에 저장돼요 <span className="text-[10px] text-slate-500">(선택)</span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        {account.providers.includes("google") && (
          <button
            type="button"
            onClick={() => void signIn("google", { callbackUrl: "/play" })}
            className="h-10 rounded-xl bg-white text-slate-800 text-sm flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <GoogleMark /> 구글 로그인
          </button>
        )}
        {account.providers.includes("kakao") && (
          <button
            type="button"
            onClick={() => void signIn("kakao", { callbackUrl: "/play" })}
            className="h-10 rounded-xl bg-[#FEE500] text-[#191919] text-sm flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <KakaoMark /> 카카오 로그인
          </button>
        )}
      </div>
      <a href="/privacy" className="block mt-2 text-right text-[10px] text-slate-500 underline hover:text-cyan-300">
        개인정보처리방침
      </a>
    </div>
  );
}
