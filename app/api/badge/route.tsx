// GET /api/badge?no=<번호>&d=<YYYY-MM-DD> : 가입 뱃지 PNG (메일·화면 공용, 개인정보는 넣지 않는다)
import { ImageResponse } from "next/og";
import { ROBOT_SRC, badgeCode } from "@/lib/signup/badge";

export const runtime = "edge";

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const no = Math.max(1, Math.min(999999, Number.parseInt(q.get("no") ?? "1", 10) || 1));
  const d = /^\d{4}-\d{2}-\d{2}$/.test(q.get("d") ?? "") ? q.get("d")! : "";
  const robot = `${new URL(req.url).origin}${ROBOT_SRC}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B1120" }}>
        <div
          style={{
            width: 560, height: 560, borderRadius: 280, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            border: "14px solid #06B6D4", background: "radial-gradient(circle at 50% 35%, #1e3a5f, #0B1120 70%)", boxShadow: "0 0 60px #06B6D4",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={robot} width={240} height={240} alt="" style={{ borderRadius: 40 }} />
          <div style={{ marginTop: 16, fontSize: 30, color: "#67e8f9", letterSpacing: 4 }}>POLY TECH</div>
          <div style={{ fontSize: 44, color: "#F59E0B", fontWeight: 700 }}>{badgeCode(no)}</div>
          <div style={{ fontSize: 22, color: "#cbd5e1" }}>{d ? `JOINED ${d}` : "JOINED"}</div>
        </div>
      </div>
    ),
    { width: 640, height: 640, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
