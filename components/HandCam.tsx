"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { hand, type HandEvent } from "@/lib/hand/tracker";

/** 카메라 상태 구독 */
export function useHandStatus() {
  return useSyncExternalStore(hand.onStatus, () => hand.status, () => "off" as const);
}

/** 손동작 이벤트 구독 (핸들러는 항상 최신 것을 사용) */
export function useHandEvents(handler: (e: HandEvent) => void, enabled = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!enabled) return;
    return hand.onEvent((e) => ref.current(e));
  }, [enabled]);
}

const GESTURE_LABEL: Record<string, string> = {
  THUMB_UP: "👍", THUMB_DOWN: "👎", THUMB_LEFT: "👈", THUMB_RIGHT: "👉", FIST: "✊", NONE: "",
};

const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

/** 거울 모드 카메라 미리보기 + 손 뼈대 + 현재 제스처 */
export default function HandCam({ className = "", color = "#22D3EE" }: { className?: string; color?: string }) {
  const status = useHandStatus();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.srcObject = status === "ready" ? hand.stream : null;
    if (status === "ready") v.play().catch(() => {});
  }, [status]);

  useEffect(() => {
    if (status !== "ready") return;
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const c = canvasRef.current;
      const ctx = c?.getContext("2d");
      if (!c || !ctx) return;
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      ctx.clearRect(0, 0, w, h);
      const lm = hand.landmarks;
      if (lm) {
        // object-cover 로 잘린 영상과 같은 좌표계로 맞춤
        const vw = videoRef.current?.videoWidth || 4, vh = videoRef.current?.videoHeight || 3;
        const sc = Math.max(w / vw, h / vh);
        const ox = (w - vw * sc) / 2, oy = (h - vh * sc) / 2;
        const pt = (i: number) => [ox + lm[i].x * vw * sc, oy + lm[i].y * vh * sc];
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const [a, b] of BONES) {
          const [ax, ay] = pt(a), [bx, by] = pt(b);
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
        ctx.fillStyle = "#F59E0B";
        for (let i = 0; i < 21; i++) {
          const [x, y] = pt(i);
          ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
      }
      ctx.font = `${Math.round(h * 0.28)}px sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(GESTURE_LABEL[hand.gesture] ?? "", w - 4, h - 2);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [status, color]);

  return (
    <div className={`relative overflow-hidden bg-slate-950 ${className}`}>
      <video ref={videoRef} muted playsInline className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {status === "loading" && (
        <p className="absolute inset-0 flex items-center justify-center text-[11px] text-cyan-300">카메라 준비 중...</p>
      )}
    </div>
  );
}
