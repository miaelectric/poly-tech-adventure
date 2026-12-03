import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 랜딩이 첫 화면(/)이 되면서 예전에 공유한 /landing 주소를 살려 둔다
  async redirects() {
    return [{ source: "/landing", destination: "/", permanent: true }];
  },
};

export default nextConfig;
