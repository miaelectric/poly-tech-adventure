// 랜딩 페이지(/)를 파일 하나짜리 HTML로 내보낸다.
// 사용: npm run dev 를 켠 상태에서 → npm run landing:html
//   LANDING_SRC   읽어 올 주소 (기본 http://localhost:3000)
//   LANDING_PLAY  START 버튼이 갈 게임 주소 (기본 https://poly-tech-adventure.vercel.app/play)
//   출력: landing.html (저장소 루트)
// Next 스크립트는 모두 빼고, CSS는 <style>로 넣고, 퀴즈·TOP 5는 아래 작은 스크립트가 대신 동작시킨다.

import { writeFile } from "node:fs/promises";

const SRC = (process.env.LANDING_SRC ?? "http://localhost:3000").replace(/\/$/, "");
const PLAY = process.env.LANDING_PLAY ?? "https://poly-tech-adventure.vercel.app/play";
const OUT = new URL("../landing.html", import.meta.url);

const get = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.text();
};

let html;
try {
  html = await get(`${SRC}/`);
} catch (e) {
  console.error(`랜딩 페이지를 읽지 못했어요 (${SRC}/). npm run dev 가 켜져 있는지 확인하세요.\n`, e.message);
  process.exit(1);
}

// 1. 로컬 CSS → <style>
const cssLinks = [...html.matchAll(/<link rel="stylesheet" href="(\/[^"]+)"[^>]*\/?>/g)];
for (const [tag, href] of cssLinks) {
  const css = (await get(SRC + href.replace(/&amp;/g, "&"))).replace(/\/\*# sourceMappingURL=[^*]*\*\//g, "");
  html = html.replace(tag, `<style>${css}</style>`);
}

// 2. Next 런타임 제거 (스크립트, 스크립트 preload, 개발용 표시)
html = html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
  .replace(/<link rel="(?:preload|modulepreload)"[^>]*href="\/[^"]*"[^>]*\/?>/g, "")
  .replace(/<next-route-announcer[\s\S]*?<\/next-route-announcer>/g, "");

// 3. 게임으로 가는 링크를 배포 주소로
html = html.replace(/href="\/play"/g, `href="${PLAY}"`);

// 4. 퀴즈 맛보기 + TOP 5 (React 컴포넌트 대신 쓰는 바닐라 스크립트)
const runtime = `<script>
(() => {
  const PLAY = ${JSON.stringify(PLAY)};
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // ---- 퀴즈 (components/landing/QuizDemo.tsx 와 같은 문제·문구) ----
  const SAMPLES = [
    { q: "스스로 이동하며 물건을 옮기는 무인운반로봇의 약자는?", o: ["AGV", "GPU", "LAN"], a: 0 },
    { q: "현실 설비를 가상 공간에 똑같이 복제해 시뮬레이션하는 기술은?", o: ["블록체인", "디지털 트윈", "클라우드 백업"], a: 1 },
    { q: "카메라 영상으로 불량품을 찾아내는 AI 분야는?", o: ["음성 합성", "암호화폐", "컴퓨터 비전"], a: 2 },
  ];
  const quiz = document.getElementById("quiz-demo");
  let idx = 0, picked = null;
  const OPT = {
    idle: "border-slate-600 bg-slate-900 hover:border-cyan-400 hover:bg-cyan-500/10",
    right: "border-emerald-400 bg-emerald-500/15 text-emerald-200",
    wrong: "border-rose-400 bg-rose-500/15 text-rose-200 animate-jiggle",
    dim: "border-slate-800 bg-slate-900/50 text-slate-500",
  };
  function renderQuiz() {
    if (!quiz) return;
    const s = SAMPLES[idx];
    const ok = picked !== null && picked === s.a;
    const msg = picked === null ? "게임에서는 키보드 1·2·3 또는 손가락 개수로 답해요." : ok ? "ACCESS GRANTED — 에너지 100% 회복!" : "ACCESS DENIED — 에너지 −25%";
    const msgCls = picked === null ? "text-slate-400" : ok ? "text-emerald-300" : "text-rose-300";
    quiz.innerHTML =
      '<div class="flex items-center justify-between mb-3"><span class="font-orbitron text-[11px] tracking-[0.2em] text-amber-300">SECURITY GATE · 30 SECTOR</span>' +
      '<span class="text-xs text-slate-400">' + (idx + 1) + " / " + SAMPLES.length + "</span></div>" +
      '<p class="text-lg sm:text-xl text-slate-100 mb-4 leading-snug">' + esc(s.q) + "</p>" +
      '<div class="grid gap-2">' +
      s.o.map((opt, i) => {
        const st = picked === null ? "idle" : i === s.a ? "right" : i === picked ? "wrong" : "dim";
        return '<button type="button" data-i="' + i + '"' + (picked !== null ? " disabled" : "") +
          ' class="flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ' + OPT[st] + '">' +
          '<span class="font-orbitron text-sm w-6 h-6 rounded-md bg-slate-800 grid place-items-center text-cyan-300">' + (i + 1) + "</span>" + esc(opt) + "</button>";
      }).join("") +
      "</div>" +
      '<div class="mt-4 min-h-[40px] flex items-center justify-between gap-3"><p class="text-sm ' + msgCls + '">' + msg + "</p>" +
      (picked !== null ? '<button type="button" data-next class="shrink-0 rounded-xl border border-cyan-400/60 px-3 py-1.5 text-sm text-cyan-200 hover:bg-cyan-500/10">다음 문제 →</button>' : "") +
      "</div>";
  }
  quiz && quiz.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-next")) { picked = null; idx = (idx + 1) % SAMPLES.length; }
    else if (picked === null) picked = Number(b.dataset.i);
    renderQuiz();
  });
  renderQuiz();

  // ---- TOP 5 (같은 사이트에 올렸을 때만 받아 와요. 파일로 열면 게임 링크를 보여 줘요) ----
  const top = document.getElementById("top-runners");
  const body = top && top.lastElementChild;
  const NAMES = { e_human: ["E조인간", "#06B6D4"], lim_junga: ["임정아", "#A855F7"], park_jy: ["박정용", "#3B82F6"], lim_sg: ["임성국", "#EC4899"], gil_wj: ["길완제", "#10B981"], ahn_yh: ["안영휘", "#F97316"], koo_bm: ["구병모", "#F59E0B"] };
  const fallback = () => {
    if (body) body.outerHTML = '<p class="text-center text-slate-400 py-10">실시간 랭킹은 게임에서 확인하세요.<br><a href="' + PLAY + '" class="inline-block mt-3 text-cyan-300 underline">명예의 전당 보러 가기 →</a></p>';
  };
  if (location.protocol === "file:") fallback();
  else fetch(new URL("/api/scores", PLAY), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((rows) => {
      if (!rows.length) return fallback();
      body.outerHTML = '<ol class="flex flex-col gap-1.5">' + rows.slice(0, 5).map((s, i) => {
        const [name, color] = NAMES[s.character_id] || NAMES.e_human;
        return '<li class="flex items-center gap-3 rounded-2xl px-3 py-2 ' + (i === 0 ? "bg-amber-500/10 ring-1 ring-amber-400/50" : "bg-slate-900/70") + '">' +
          '<span class="w-7 text-center font-orbitron text-sm text-slate-400">' + (["🥇", "🥈", "🥉"][i] || i + 1) + "</span>" +
          '<span class="flex-1 min-w-0"><span class="block truncate text-slate-100">' + esc(s.player_name) + '</span><span class="text-[11px]" style="color:' + color + '">' + name + "</span></span>" +
          '<span class="text-right"><span class="font-orbitron text-lg text-cyan-200">' + Number(s.score) + '</span><span class="block text-[9px] font-orbitron text-slate-500">SECTOR</span></span></li>';
      }).join("") + "</ol>";
    })
    .catch(fallback);
})();
</script>`;
html = html.replace("</body>", `${runtime}</body>`);

await writeFile(OUT, html, "utf8");
console.log(`landing.html 저장 완료 (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB) · START → ${PLAY}`);
