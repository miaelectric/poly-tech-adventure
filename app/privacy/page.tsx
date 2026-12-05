import type { Metadata } from "next";
import Link from "next/link";

// 개인정보처리방침 (/privacy) — 구글 OAuth 앱 게시에 필요한 공개 링크. 내용은 실제 저장 항목과 맞춘다 (docs/TRD.md §7)
export const metadata: Metadata = {
  title: "개인정보처리방침 — 폴리의 테크 모험",
  description: "폴리의 테크 모험이 처리하는 개인정보와 삭제 요청 방법",
};

const UPDATED = "2026년 12월 3일";
const CONTACT = "ohohnew@hotmail.com";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl text-slate-50 mb-3">{title}</h2>
      <div className="text-slate-300 leading-relaxed space-y-2 select-text">{children}</div>
    </section>
  );
}

export default function Privacy() {
  return (
    <main className="h-[100dvh] overflow-y-auto overflow-x-hidden">
      <style>{`.rotate-hint{display:none!important}`}</style>
      <div className="max-w-2xl mx-auto px-4 py-10 pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
        <Link href="/" className="text-sm text-cyan-300 hover:underline">
          ← 폴리의 테크 모험
        </Link>
        <h1 className="neon-title text-3xl sm:text-4xl mt-4">개인정보처리방침</h1>
        <p className="text-sm text-slate-500 mt-2">시행일: {UPDATED}</p>

        <Section title="1. 개요">
          <p>
            폴리의 테크 모험(https://poly-tech-adventure.vercel.app, 이하 &lsquo;게임&rsquo;)은 로그인 없이도 플레이할 수 있는 무료 웹 게임입니다.
            이 방침은 게임이 어떤 정보를 왜 처리하는지, 어떻게 삭제를 요청할 수 있는지 설명합니다.
          </p>
        </Section>

        <Section title="2. 처리하는 정보">
          <p className="text-slate-100">게스트로 플레이할 때</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>명예의 전당에 기록을 올리면: 직접 입력한 닉네임, 점수(섹터), 사용한 캐릭터, 기록 시각, 게임 세션 식별값(부정 기록 방지용)</li>
            <li>이 기기의 브라우저 저장소(localStorage)에만 저장: 최고 기록, 닉네임, 선택한 캐릭터, 효과음·손동작 설정 — 서버로 보내지 않습니다.</li>
          </ul>
          <p className="text-slate-100 pt-2">구글·카카오로 로그인할 때 (선택)</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>로그인 서비스 이름(구글/카카오)과 그 서비스가 주는 계정 식별번호</li>
            <li>표시 이름(구글 프로필 이름 또는 카카오 닉네임) — 닉네임 칸을 채우는 데만 씁니다.</li>
            <li>계정의 최고 기록, 계정에 연결된 랭킹 기록, 가입·마지막 로그인 시각, 가입 뱃지 번호</li>
            <li>
              이메일 주소 — 처음 가입할 때 가입 뱃지 안내 메일을 한 번 보내고, 운영자만 보는 가입자 명단(구글 스프레드시트·노션 데이터베이스)에 가입 시각·뱃지 번호·표시 이름과 함께
              적어 둡니다. 게임 데이터베이스와 로그인 쿠키에는 저장하지 않습니다. (구글은 <code>openid profile email</code>, 카카오는 <code>profile_nickname</code>
              과 이메일 동의를 받은 경우 <code>account_email</code>을 요청)
            </li>
          </ul>
          <p>프로필 사진은 저장하지 않습니다.</p>
          <p className="text-slate-100 pt-2">손동작(카메라) 조작을 켤 때</p>
          <p>카메라 영상은 브라우저 안에서만 손 모양을 인식하는 데 쓰이며, 영상이나 이미지를 서버로 보내거나 저장하지 않습니다.</p>
        </Section>

        <Section title="3. 이용 목적">
          <ul className="list-disc pl-5 space-y-1">
            <li>명예의 전당(랭킹) 표시와 부정 기록 방지</li>
            <li>로그인한 경우: 다른 기기에서도 최고 기록과 캐릭터 해금을 이어서 쓰게 하기</li>
            <li>처음 가입한 경우: 가입 뱃지 발급과 안내 메일 1회 발송, 가입자 현황 파악</li>
          </ul>
          <p>광고, 마케팅, 외부 판매에는 쓰지 않습니다.</p>
        </Section>

        <Section title="4. 쿠키">
          <p>로그인하면 로그인 상태를 유지하기 위한 쿠키(최대 30일)가 저장됩니다. 로그아웃하면 삭제됩니다. 광고·분석용 쿠키는 쓰지 않습니다.</p>
        </Section>

        <Section title="5. 보관 기간과 삭제">
          <p>
            랭킹 기록과 계정 정보는 게임을 운영하는 동안 보관합니다. 삭제를 원하시면 아래 연락처로 로그인한 서비스(구글/카카오)와 닉네임을 알려 주세요.
            확인 후 계정 정보·기록과 가입자 명단의 해당 줄을 지체 없이 삭제합니다. 이 기기의 정보는 브라우저 설정에서 사이트 데이터를 지우면 바로 삭제됩니다.
          </p>
        </Section>

        <Section title="6. 처리를 맡기는 곳">
          <ul className="list-disc pl-5 space-y-1">
            <li>Vercel Inc. — 웹사이트 호스팅 (서버 위치: 싱가포르)</li>
            <li>Neon Inc. — 데이터베이스 (서버 위치: 싱가포르)</li>
            <li>Google LLC, 주식회사 카카오 — 로그인 인증</li>
            <li>Google LLC, Notion Labs, Inc. — 가입자 명단 보관(구글 스프레드시트·노션 데이터베이스)</li>
            <li>Resend (Plus Five Five, Inc.) — 가입 뱃지 안내 메일 발송</li>
          </ul>
        </Section>

        <Section title="7. 연락처">
          <p>
            개인정보 관련 문의와 삭제 요청:{" "}
            <a href={`mailto:${CONTACT}`} className="text-cyan-300 underline">
              {CONTACT}
            </a>
          </p>
          <p>이 방침이 바뀌면 이 페이지에 시행일과 함께 알립니다.</p>
        </Section>
      </div>
    </main>
  );
}
