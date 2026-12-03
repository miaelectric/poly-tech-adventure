import type { Metadata } from "next";
import Link from "next/link";
import CharacterAvatar from "@/components/CharacterAvatar";
import TechHero from "@/components/TechHero";
import QuizDemo from "@/components/landing/QuizDemo";
import TopRunners from "@/components/landing/TopRunners";
import { CHARACTERS } from "@/lib/characters";
import { avatarDataUrl } from "@/lib/avatars";

const HERO_SRC = avatarDataUrl("e_human");

// 랜딩 페이지 (/): 게임 소개 + 게임(/play)으로 보내는 CTA
export const metadata: Metadata = {
  title: "폴리의 테크 모험 — 스마트 물류 아케이드",
  description:
    "컨베이어 발판을 오르고, 보안 퀴즈를 통과하고, 6명의 캐릭터를 해금하세요. 키보드·터치·손동작으로 즐기는 무료 웹 게임.",
};

const ZONES = [
  { from: 0, name: "1F 입출고장", desc: "랙 선반과 도크 표지등 사이로 첫 발판을 밟아요.", color: "#06B6D4" },
  { from: 25, name: "자동화 분류 라인", desc: "바코드 스캐너와 분류 벨트가 쉴 새 없이 돌아가요.", color: "#3B82F6" },
  { from: 50, name: "고공 AGV 허브", desc: "무인운반로봇이 오가는 높은 허브 구역이에요.", color: "#8B5CF6" },
  { from: 100, name: "중앙 AI 관제탑", desc: "물류 센터의 꼭대기. 골드빛 관제탑이 기다려요.", color: "#F59E0B" },
];

const CONTROLS = [
  {
    icon: "⌨️",
    title: "키보드",
    rows: [
      ["TURN", "A · ← · Space"],
      ["CLIMB", "D · → · Enter"],
      ["일시정지", "Esc · P"],
      ["퀴즈", "1 · 2 · 3"],
    ],
  },
  {
    icon: "📱",
    title: "터치",
    rows: [
      ["TURN", "왼쪽 버튼"],
      ["CLIMB", "오른쪽 버튼"],
      ["일시정지", "❚❚ 버튼"],
      ["퀴즈", "보기 누르기"],
    ],
  },
  {
    icon: "✋",
    title: "손동작 (카메라)",
    rows: [
      ["왼쪽 / 오른쪽", "주먹 + 엄지 👈 / 👉"],
      ["시작 · 재가동", "👍"],
      ["일시정지", "👎"],
      ["퀴즈", "손가락 1 · 2 · 3개"],
    ],
    badge: "NEW",
  },
];

// 지그재그 발판 (아래 → 위)
const PADS = [
  { x: 40, y: 250 },
  { x: 100, y: 210 },
  { x: 160, y: 170 },
  { x: 100, y: 130 },
  { x: 160, y: 90 },
  { x: 220, y: 50 },
  { x: 280, y: 10 },
];

function SectionTitle({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div className="text-center mb-8 sm:mb-10">
      <p className="font-orbitron text-[11px] sm:text-xs tracking-[0.3em] text-cyan-400 mb-2">{eyebrow}</p>
      <h2 className="text-3xl sm:text-4xl text-slate-50">{title}</h2>
      {desc && <p className="mt-3 text-slate-400 max-w-xl mx-auto leading-relaxed">{desc}</p>}
    </div>
  );
}

function PlayButton({ big = false }: { big?: boolean }) {
  return (
    <Link
      href="/play"
      className={`btn-3d inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-cyan-400 to-blue-600 text-white shadow-start-btn ${
        big ? "px-10 py-4 text-2xl" : "px-7 py-3 text-xl"
      }`}
    >
      시스템 가동 <span className="font-orbitron text-sm opacity-90">(START)</span>
    </Link>
  );
}

export default function Landing() {
  return (
    <main className="landing h-[100dvh] overflow-y-auto overflow-x-hidden scroll-smooth">
      {/* 랜딩은 가로 화면도 허용 */}
      <style>{`.rotate-hint{display:none!important}`}</style>

      {/* 상단 바 */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#0B1120]/75 border-b border-cyan-500/20">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CharacterAvatar id="e_human" size={30} />
            <span className="neon-title text-lg">폴리의 테크 모험</span>
          </span>
          <nav className="flex items-center gap-4 text-sm">
            <a href="#how" className="hidden sm:inline text-slate-300 hover:text-cyan-300">플레이 방법</a>
            <a href="#characters" className="hidden sm:inline text-slate-300 hover:text-cyan-300">캐릭터</a>
            <a href="#ranking" className="hidden sm:inline text-slate-300 hover:text-cyan-300">랭킹</a>
            <Link href="/play" className="rounded-xl border border-cyan-400/70 px-3 py-1.5 text-cyan-200 hover:bg-cyan-500/10">
              플레이 ▶
            </Link>
          </nav>
        </div>
      </header>

      {/* 히어로 */}
      <section className="relative px-4 pt-12 sm:pt-20 pb-10">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[1.1fr_1fr] gap-10 items-center">
          <div className="text-center md:text-left">
            <p className="inline-block font-orbitron text-[11px] tracking-[0.25em] text-amber-300 border border-amber-400/50 rounded-full px-3 py-1 mb-5">
              SMART LOGISTICS ARCADE
            </p>
            <h1 className="neon-title text-5xl sm:text-6xl leading-tight">
              폴리의
              <br />
              테크 모험
            </h1>
            <p className="font-orbitron text-xs sm:text-sm tracking-[0.35em] text-cyan-300/80 mt-3">POLY&apos;S TECH ADVENTURE</p>
            <p className="mt-6 text-lg sm:text-xl text-slate-300 leading-relaxed">
              멈추지 않는 스마트 물류 센터.
              <br className="hidden sm:block" /> 컨베이어 발판을 <span className="text-cyan-300">한 칸씩 오르며</span> 에너지가 바닥나기 전에
              <span className="text-amber-300"> 중앙 AI 관제탑</span>까지 올라가세요.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 items-center md:items-start">
              <PlayButton big />
              <a href="#how" className="px-6 py-4 text-lg text-slate-300 hover:text-cyan-300">
                어떻게 하나요? ↓
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-500">설치 없음 · 무료 · PC와 휴대폰 브라우저에서 바로</p>
          </div>

          <div className="relative rounded-[28px] border border-cyan-500/40 bg-slate-950/85 shadow-[0_0_40px_rgba(6,182,212,0.18)] overflow-hidden">
            <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
            <div className="px-5 pt-5 flex items-center justify-between">
              <span className="font-orbitron text-cyan-200">
                <span className="text-3xl">042</span> <span className="text-xs text-slate-400">SECTOR</span>
              </span>
              <span className="text-xs text-slate-400">자동화 분류 라인</span>
            </div>
            <div className="mx-5 mt-3 h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="landing-energy h-full rounded-full bg-gradient-to-r from-amber-400 via-cyan-400 to-cyan-300" />
            </div>
            <TechHero id="e_human" color="#06B6D4" />
            <div className="grid grid-cols-3 text-center border-t border-slate-800 divide-x divide-slate-800">
              {[
                ["6", "캐릭터"],
                ["16", "보안 퀴즈"],
                ["3", "조작 방식"],
              ].map(([n, l]) => (
                <div key={l} className="py-4">
                  <div className="font-orbitron text-2xl text-cyan-200">{n}</div>
                  <div className="text-xs text-slate-400">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 플레이 방법 */}
      <section id="how" className="px-4 py-16 sm:py-24 scroll-mt-14">
        <div className="max-w-5xl mx-auto">
          <SectionTitle eyebrow="HOW TO PLAY" title="버튼은 단 두 개" desc="발판은 왼쪽·오른쪽 대각선으로 이어져요. 다음 발판이 같은 방향이면 CLIMB, 반대 방향이면 TURN!" />
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="relative rounded-3xl border border-slate-700 bg-slate-950/70 p-6 overflow-hidden">
              <svg viewBox="0 0 340 280" className="w-full h-auto" aria-label="지그재그로 이어진 발판 예시">
                {PADS.map((p, i) => (
                  <g key={i} className="landing-pad" style={{ animationDelay: `${i * 0.35}s` }}>
                    <rect x={p.x} y={p.y + 12} width="56" height="12" rx="3" fill="#1E293B" stroke="#334155" />
                    <rect x={p.x + 4} y={p.y + 20} width="48" height="2.5" rx="1" fill="#06B6D4" className="landing-pad-led" />
                  </g>
                ))}
                <image href={HERO_SRC} x="169" y="134" width="38" height="48" className="animate-bob" />
                {/* 다음 발판으로 가는 조작 */}
                <text x="162" y="228" fill="#67E8F9" fontSize="11" fontFamily="Orbitron">▲ CLIMB</text>
                <text x="222" y="188" fill="#67E8F9" fontSize="11" fontFamily="Orbitron">▲ CLIMB</text>
                <text x="16" y="148" fill="#F59E0B" fontSize="11" fontFamily="Orbitron">⟲ TURN</text>
                <text x="222" y="108" fill="#F59E0B" fontSize="11" fontFamily="Orbitron">⟲ TURN</text>
                <text x="282" y="68" fill="#67E8F9" fontSize="11" fontFamily="Orbitron">▲ CLIMB</text>
              </svg>
            </div>
            <div className="grid gap-4">
              <div className="rounded-2xl border border-cyan-500/40 bg-slate-950/70 p-5 flex gap-4 items-start">
                <span className="shrink-0 font-orbitron text-cyan-300 text-xl w-16 h-16 rounded-2xl bg-cyan-500/10 grid place-items-center">▲</span>
                <div>
                  <h3 className="text-xl text-slate-50">CLIMB <span className="text-slate-400 text-base">· 전진</span></h3>
                  <p className="text-slate-400 mt-1">바라보는 방향으로 한 칸 올라가요.</p>
                </div>
              </div>
              <div className="rounded-2xl border border-amber-400/40 bg-slate-950/70 p-5 flex gap-4 items-start">
                <span className="shrink-0 font-orbitron text-amber-300 text-xl w-16 h-16 rounded-2xl bg-amber-500/10 grid place-items-center">⟲</span>
                <div>
                  <h3 className="text-xl text-slate-50">TURN <span className="text-slate-400 text-base">· 방향 전환</span></h3>
                  <p className="text-slate-400 mt-1">몸을 돌린 뒤 반대쪽 발판으로 올라가요.</p>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-5 flex gap-4 items-start">
                <span className="shrink-0 text-2xl w-16 h-16 rounded-2xl bg-slate-800 grid place-items-center">⚡</span>
                <div>
                  <h3 className="text-xl text-slate-50">에너지를 지켜라</h3>
                  <p className="text-slate-400 mt-1">
                    에너지는 계속 줄어들고, 빠르게 오를수록 다시 차요. 발판 위 <span className="text-cyan-300">데이터 칩</span>을 줍고, 방향을 잘못
                    고르면 추락!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 조작 방식 */}
      <section className="px-4 py-16 sm:py-24 bg-slate-950/40 border-y border-slate-800/80">
        <div className="max-w-5xl mx-auto">
          <SectionTitle eyebrow="CONTROLS" title="키보드, 터치, 그리고 손동작" desc="웹캠을 켜면 손짓만으로 플레이할 수 있어요. 주먹을 쥐고 엄지로 가고 싶은 방향을 가리키세요." />
          <div className="grid md:grid-cols-3 gap-4">
            {CONTROLS.map((c) => (
              <div
                key={c.title}
                className={`relative rounded-3xl border p-5 bg-slate-950/80 ${c.badge ? "border-cyan-400/70 shadow-neon-cyan" : "border-slate-700"}`}
              >
                {c.badge && (
                  <span className="absolute -top-2.5 right-4 font-orbitron text-[10px] tracking-widest bg-cyan-400 text-slate-950 px-2 py-0.5 rounded-full">
                    {c.badge}
                  </span>
                )}
                <div className="text-4xl mb-3">{c.icon}</div>
                <h3 className="text-xl text-slate-50 mb-3">{c.title}</h3>
                <dl className="grid gap-2 text-sm">
                  {c.rows.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 border-b border-slate-800 pb-2 last:border-0">
                      <dt className="text-slate-400">{k}</dt>
                      <dd className="text-slate-100 text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-slate-500 mt-5">
            손동작 인식은 브라우저 안에서만 처리돼요(MediaPipe). 카메라 영상은 서버로 보내지 않아요.
          </p>
        </div>
      </section>

      {/* 캐릭터 */}
      <section id="characters" className="px-4 py-16 sm:py-24 scroll-mt-14">
        <div className="max-w-5xl mx-auto">
          <SectionTitle eyebrow="CHARACTERS" title="6명의 오퍼레이터를 해금하세요" desc="최고 기록이 20 · 40 · 60 · 80 · 100 섹터를 넘을 때마다 새 캐릭터와 고유 스킬이 열려요." />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {CHARACTERS.map((c) => (
              <article
                key={c.id}
                className="group relative rounded-3xl border bg-slate-950/80 p-4 sm:p-5 flex flex-col sm:flex-row gap-3 sm:gap-4 items-center sm:items-start text-center sm:text-left transition hover:-translate-y-1"
                style={{ borderColor: `${c.themeColor}66`, boxShadow: `0 0 24px ${c.themeColor}1f` }}
              >
                <span
                  className="shrink-0 w-20 h-24 rounded-2xl grid place-items-end justify-center overflow-hidden"
                  style={{ background: `linear-gradient(180deg, transparent, ${c.themeColor}33)` }}
                >
                  <CharacterAvatar id={c.id} size={86} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                    <h3 className="text-xl text-slate-50">{c.name}</h3>
                    <span className="font-orbitron text-[9px] tracking-wider px-1.5 py-0.5 rounded" style={{ color: c.themeColor, background: `${c.themeColor}22` }}>
                      {c.skillType}
                    </span>
                  </div>
                  <p className="font-orbitron text-[10px] text-slate-500 mt-0.5">
                    {c.unlockScore === 0 ? "DEFAULT" : `UNLOCK ${c.unlockScore} SECTOR`}
                  </p>
                  <p className="mt-2 text-sm" style={{ color: c.themeColor }}>
                    ⚡ {c.skillName}
                  </p>
                  <p className="text-sm text-slate-400 leading-snug mt-0.5">{c.skillDescription}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 구역 */}
      <section className="px-4 py-16 sm:py-24 bg-slate-950/40 border-y border-slate-800/80">
        <div className="max-w-5xl mx-auto">
          <SectionTitle eyebrow="ROUTE MAP" title="1층부터 관제탑까지" desc="오를수록 배경이 바뀌어요. 어디까지 올라갈 수 있을까요?" />
          <ol className="relative grid gap-4 md:grid-cols-4">
            {ZONES.map((z, i) => (
              <li key={z.name} className="relative rounded-3xl border bg-slate-950/80 p-5" style={{ borderColor: `${z.color}66` }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-3 h-3 rounded-full" style={{ background: z.color, boxShadow: `0 0 12px ${z.color}` }} />
                  <span className="font-orbitron text-xs" style={{ color: z.color }}>
                    ZONE {i + 1} · {z.from}+
                  </span>
                </div>
                <h3 className="text-xl text-slate-50">{z.name}</h3>
                <p className="text-sm text-slate-400 mt-1 leading-snug">{z.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 퀴즈 + 랭킹 */}
      <section id="ranking" className="px-4 py-16 sm:py-24 scroll-mt-14">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10">
          <div>
            <SectionTitle eyebrow="SECURITY GATE" title="보안 게이트를 통과하라" />
            <p className="text-slate-400 -mt-4 mb-6 text-center leading-relaxed">
              30 · 50 · 80 섹터, 그 뒤로는 50 섹터마다 AI·스마트 팩토리 상식 퀴즈가 나와요. 지금 한번 풀어 보세요.
            </p>
            <QuizDemo />
          </div>
          <div>
            <SectionTitle eyebrow="HALL OF FAME" title="명예의 전당" />
            <p className="text-slate-400 -mt-4 mb-6 text-center leading-relaxed">
              닉네임을 정하고 플레이하면 기록이 실시간 TOP 20 랭킹에 올라가요.
            </p>
            <TopRunners />
          </div>
        </div>
      </section>

      {/* 마지막 CTA */}
      <section className="px-4 pb-20 pt-6">
        <div className="max-w-3xl mx-auto text-center rounded-[32px] border border-cyan-500/40 bg-gradient-to-b from-cyan-500/10 to-blue-600/5 px-6 py-12 shadow-[0_0_60px_rgba(6,182,212,0.15)]">
          <div className="flex justify-center -space-x-3 mb-6">
            {CHARACTERS.map((c, i) => (
              <span key={c.id} className="animate-bob" style={{ animationDelay: `${i * 0.2}s` }}>
                <CharacterAvatar id={c.id} size={56} />
              </span>
            ))}
          </div>
          <h2 className="neon-title text-3xl sm:text-4xl">물류 센터가 가동을 기다려요</h2>
          <p className="text-slate-400 mt-3 mb-8">로그인 없이 바로 시작. 오늘의 최고 섹터를 갱신해 보세요.</p>
          <PlayButton big />
        </div>
      </section>

      <footer className="border-t border-slate-800 px-4 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center text-xs text-slate-500">
        <span className="font-orbitron tracking-widest">v2.0.0 · SMART LOGISTICS ARCADE</span>
        <span className="mx-2">·</span>
        폴리의 테크 모험
        <span className="mx-2">·</span>
        <Link href="/privacy" className="underline hover:text-cyan-300">
          개인정보처리방침
        </Link>
      </footer>
    </main>
  );
}
