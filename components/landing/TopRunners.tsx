"use client";

import { useEffect, useState } from "react";
import CharacterAvatar from "@/components/CharacterAvatar";
import { API_TIMEOUT_MS, type ScoreRow } from "@/components/Leaderboard";
import { DEFAULT_CHARACTER, getCharacter, isCharacterId } from "@/lib/characters";

type Load = "loading" | "ok" | "empty" | "off";

/** 랜딩 페이지용 명예의 전당 TOP 5 (GET /api/scores 재사용) */
export default function TopRunners() {
  const [rows, setRows] = useState<ScoreRow[]>([]);
  const [state, setState] = useState<Load>("loading");

  useEffect(() => {
    fetch("/api/scores", { signal: AbortSignal.timeout(API_TIMEOUT_MS), cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const data = (await r.json()) as ScoreRow[];
        setRows(data.slice(0, 5));
        setState(data.length ? "ok" : "empty");
      })
      .catch(() => setState("off"));
  }, []);

  return (
    <div id="top-runners" className="rounded-3xl border border-cyan-500/40 bg-slate-950/80 p-4 sm:p-5 shadow-neon-cyan">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-lg text-slate-100">🏆 명예의 전당</h3>
        <span className="font-orbitron text-[10px] tracking-widest text-cyan-300 border border-cyan-400/50 px-2 py-0.5 rounded-full">
          LIVE TOP 5
        </span>
      </div>
      {state !== "ok" ? (
        <p className="text-center text-slate-400 py-10">
          {state === "loading"
            ? "랭킹 데이터 수신 중..."
            : state === "empty"
              ? "아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!"
              : "지금은 랭킹을 불러올 수 없어요."}
        </p>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {rows.map((s, i) => {
            const spec = getCharacter(isCharacterId(s.character_id) ? s.character_id : DEFAULT_CHARACTER);
            return (
              <li key={s.id} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${i === 0 ? "bg-amber-500/10 ring-1 ring-amber-400/50" : "bg-slate-900/70"}`}>
                <span className="w-7 text-center font-orbitron text-sm text-slate-400">
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                </span>
                <span
                  className="w-9 h-10 rounded-lg bg-slate-950 border flex items-end justify-center overflow-hidden"
                  style={{ borderColor: spec.themeColor }}
                >
                  <CharacterAvatar id={spec.id} size={38} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-slate-100">{s.player_name}</span>
                  <span className="text-[11px]" style={{ color: spec.themeColor }}>
                    {spec.name}
                  </span>
                </span>
                <span className="text-right">
                  <span className="font-orbitron text-lg text-cyan-200">{s.score}</span>
                  <span className="block text-[9px] font-orbitron text-slate-500">SECTOR</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
