import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// 구글·카카오 로그인 콜백 (/api/auth/callback/google, /api/auth/callback/kakao)
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
