# 폴리의 테크 모험 (Poly's Tech Adventure)

스마트 물류 컨베이어를 오르는 '무한의 계단'식 아케이드 웹 게임이에요. PC 키보드, 휴대폰 터치, **웹캠 손동작**으로 조작할 수 있어요.

- 기획: [docs/PRD.md](docs/PRD.md) · 기술 명세: [docs/TRD.md](docs/TRD.md) · 개발 안내(Claude용 포함): [CLAUDE.md](CLAUDE.md)

## 바로 실행하기

준비물: **Node.js 22 이상** (권장 24 이상), 웹캠(손동작을 쓸 때만)

```bash
npm install      # 설치. 손동작용 MediaPipe 파일도 자동으로 준비돼요
npm run dev      # http://localhost:3000
```

DB를 설정하지 않아도 바로 실행돼요. 이때 랭킹은 서버 메모리에 저장되고, 서버를 다시 켜면 사라져요.

### 랭킹 DB(Neon) 연결하기 — 선택

Vercel 프로젝트에 접근 권한이 있다면:

```bash
npx vercel login
npx vercel link          # 이 폴더를 Vercel 프로젝트에 연결
npm run env:pull         # .env.local(개발 DB) + .env.prod.local(운영 DB)을 받아요
npm run db:schema        # 개발 DB에 테이블 만들기 (여러 번 실행해도 안전)
npm run dev
```

권한이 없다면 `.env.example`을 `.env.local`로 복사하고, 직접 만든 Neon Postgres 주소를 `DATABASE_URL`에 넣은 뒤 `npm run db:schema`를 실행하세요.
env 파일은 비밀 정보라서 커밋하지 않아요.

## 랜딩 페이지

첫 화면(`/`)이 게임 소개 페이지예요. 플레이 방법, 조작, 캐릭터, 구역, 퀴즈 맛보기, 실시간 TOP 5를 보여 주고, START 버튼을 누르면 게임(`/play`, 로컬: http://localhost:3000/play)으로 들어가요. 예전 주소 `/landing`은 `/`로 이동해요.

서버 없이 열 수 있는 HTML 파일이 필요하면 `npm run dev`를 켠 채로 `npm run landing:html`을 실행하세요. 저장소 루트에 `landing.html`이 만들어지고, START 버튼은 배포된 게임(https://poly-tech-adventure.vercel.app/play)으로 연결돼요.

## 구글·카카오 로그인 (선택)

로그인하지 않아도 지금처럼 플레이할 수 있어요. 로그인하면 랭킹 기록이 계정에 연결되고, 최고 기록과 캐릭터 해금이 계정에 저장돼서 다른 기기에서도 이어져요.

키를 넣은 제공자만 로그인 버튼이 나와요. `.env.example`에서 `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLIENT_ID`·`GOOGLE_CLIENT_SECRET`, `KAKAO_CLIENT_ID`(·`KAKAO_CLIENT_SECRET`)를 보고 `.env.local`(로컬)과 Vercel 환경 변수(운영)에 넣으세요. 키는 커밋하지 마세요.

- 구글 리디렉션 URI: `https://poly-tech-adventure.vercel.app/api/auth/callback/google` (로컬은 `http://localhost:3000/api/auth/callback/google`)
- 개인정보처리방침은 `/privacy`에 있어요. 구글 앱을 게시할 때 이 링크와 홈페이지(`/`)가 필요해요.
- 카카오 Redirect URI: `https://poly-tech-adventure.vercel.app/api/auth/callback/kakao` (로컬은 `http://localhost:3000/api/auth/callback/kakao`), 동의항목은 '닉네임'만 켜면 돼요.

## 조작 방법

| 동작 | 키보드 | 터치 | 손동작(카메라) |
|---|---|---|---|
| 왼쪽 발판으로 | `A` · `←` | 왼쪽 버튼 | — |
| 오른쪽 발판으로 | `D` · `→` | 오른쪽 버튼 | — |
| 왼쪽 / 오른쪽 발판으로 | — | — | 주먹 쥐고 엄지 👈 / 👉 |
| 게임 시작 · 재가동 | `Enter` | START 버튼 | 👍 |
| 일시정지 | `Esc` · `P` | ❚❚ 버튼 | 👎 |
| 퀴즈 답 | `1` · `2` · `3` | 보기 누르기 | 손가락 1 · 2 · 3개 |

### 손동작 사용하기
1. 시작 화면에서 **✋ 손동작 조작** 스위치를 켜고, 카메라 권한을 허용하세요.
2. 카메라에서 50cm~1m 떨어져 손 전체가 보이게 하세요. **손등이 카메라를 향하면** 가장 잘 인식돼요.
3. 같은 방향으로 연달아 갈 때는 **주먹 → 엄지 👉 → 주먹 → 엄지 👉** 처럼 엄지를 한 번 접었다 펴세요.
4. 카메라는 **https 주소나 localhost**에서만 켜져요. 휴대폰에서는 Vercel에 배포한 주소로 접속하세요.

## 캐릭터 (최고 기록으로 해금)

| 해금 | 캐릭터 | 스킬 |
|---|---|---|
| 기본 | E조인간 | 에너지 감소 10% 느림 |
| 20 | 임정아 | 데이터 칩 +2 섹터 |
| 40 | 박정용 | 다음 5개 발판 경로 표시 |
| 60 | 임성국 | 방향 실수 시 에너지 15%만 잃고 버팀 (2회) |
| 80 | 길완제 | 방향 실수 1회 자동 복구 |
| 100 | 안영휘 | 15연속 빠른 입력 시 3초 피버 |
| 120 | 구병모 | 회복량 +30%, 퀴즈 오답 패널티 면제 |

## 배포

GitHub `main`에 푸시하면 Vercel이 배포해요. 빌드할 때 MediaPipe 파일 복사와 DB 스키마 적용(`DATABASE_URL`이 있을 때)이 자동으로 실행돼요.

## 문제 해결

| 증상 | 해결 |
|---|---|
| "카메라를 찾을 수 없어요" / 권한 거부 | 브라우저 주소창의 카메라 권한을 허용하세요. Windows는 설정 → 개인 정보 → 카메라에서 허용하고, Zoom·Teams 같은 다른 앱은 닫으세요 |
| 손동작이 전혀 반응하지 않음 | `public/mediapipe/wasm`이 있는지 확인하고, 없으면 `npm install` 또는 `node scripts/copy_mediapipe.mjs`를 실행하세요 |
| 랭킹 서버가 준비되지 않았어요 | 운영 환경에 `DATABASE_URL`이 없어요. Vercel 환경 변수를 확인하세요 |
| `apply_schema: Node.js 22 이상이 필요합니다` | Node.js를 22 이상으로 올리세요 |
