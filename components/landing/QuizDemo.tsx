"use client";

import { useState } from "react";

// 랜딩 페이지 보안 게이트 맛보기 (실제 퀴즈 풀은 lib/quiz.ts)
const SAMPLES = [
  { q: "스스로 이동하며 물건을 옮기는 무인운반로봇의 약자는?", o: ["AGV", "GPU", "LAN"], a: 0 },
  { q: "현실 설비를 가상 공간에 똑같이 복제해 시뮬레이션하는 기술은?", o: ["블록체인", "디지털 트윈", "클라우드 백업"], a: 1 },
  { q: "카메라 영상으로 불량품을 찾아내는 AI 분야는?", o: ["음성 합성", "암호화폐", "컴퓨터 비전"], a: 2 },
] as const;

export default function QuizDemo() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const s = SAMPLES[idx];
  const correct = picked !== null && picked === s.a;

  return (
    <div id="quiz-demo" className="rounded-3xl border border-amber-400/50 bg-slate-950/80 p-5 sm:p-6 shadow-neon-amber">
      <div className="flex items-center justify-between mb-3">
        <span className="font-orbitron text-[11px] tracking-[0.2em] text-amber-300">SECURITY GATE · 30 SECTOR</span>
        <span className="text-xs text-slate-400">
          {idx + 1} / {SAMPLES.length}
        </span>
      </div>
      <p className="text-lg sm:text-xl text-slate-100 mb-4 leading-snug">{s.q}</p>
      <div className="grid gap-2">
        {s.o.map((opt, i) => {
          const state =
            picked === null ? "idle" : i === s.a ? "right" : i === picked ? "wrong" : "dim";
          return (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              onClick={() => setPicked(i)}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                state === "idle"
                  ? "border-slate-600 bg-slate-900 hover:border-cyan-400 hover:bg-cyan-500/10"
                  : state === "right"
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                    : state === "wrong"
                      ? "border-rose-400 bg-rose-500/15 text-rose-200 animate-jiggle"
                      : "border-slate-800 bg-slate-900/50 text-slate-500"
              }`}
            >
              <span className="font-orbitron text-sm w-6 h-6 rounded-md bg-slate-800 grid place-items-center text-cyan-300">
                {i + 1}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
      <div className="mt-4 min-h-[40px] flex items-center justify-between gap-3">
        <p className={`text-sm ${picked === null ? "text-slate-400" : correct ? "text-emerald-300" : "text-rose-300"}`}>
          {picked === null
            ? "게임에서는 키보드 1·2·3 또는 손가락 개수로 답해요."
            : correct
              ? "ACCESS GRANTED — 에너지 100% 회복!"
              : "ACCESS DENIED — 에너지 −25%"}
        </p>
        {picked !== null && (
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setIdx((idx + 1) % SAMPLES.length);
            }}
            className="shrink-0 rounded-xl border border-cyan-400/60 px-3 py-1.5 text-sm text-cyan-200 hover:bg-cyan-500/10"
          >
            다음 문제 →
          </button>
        )}
      </div>
    </div>
  );
}
