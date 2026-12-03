import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user?: DefaultSession["user"] & {
      /** poly_tech_users.id (저장소를 못 쓰면 null) */
      id: number | null;
      provider: "google" | "kakao" | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: number;
    provider?: string;
  }
}
