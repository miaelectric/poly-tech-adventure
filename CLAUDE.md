# CLAUDE.md — 폴리의 테크 모험 (Poly's Tech Adventure)

> 이 저장소에서 작업하는 Claude(및 사람)를 위한 프로젝트 안내서.
> **사용자와의 대화는 한국어로 한다.** 기획은 [docs/PRD.md](docs/PRD.md), 기술 명세는 [docs/TRD.md](docs/TRD.md)를 따른다.
> 기능·구조·명령어를 바꾸면 같은 작업 안에서 이 파일, TRD, README를 함께 갱신한다.

---

## 1. 한눈에 보기

- **장르:** '무한의 계단'식 하이퍼 캐주얼 웹 게임을 스마트 물류 컨베이어 테마로 바꾼 것. 다음 발판이 있는 쪽(왼쪽/오른쪽)을 누르는 두 가지 조작으로 발판을 오른다.
- **기술:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · Canvas 2D 렌더링 · Neon Postgres(`@neondatabase/serverless`) · Vercel(`sin1` 리전) · MediaPipe Hand Landmarker(`@mediapipe/tasks-vision` 1.2.3, 손동작 조작).
- **조작 방법:**
  - 키보드: `A`/`←` = 왼쪽, `D`/`→` = 오른쪽(화면 기준), `Esc`/`P` = 일시정지, 퀴즈는 `1`~`3`
  - 터치: 화면 하단 버튼
  - **손동작(카메라):** 주먹 쥐고 엄지 👈/👉 = 그 방향 발판으로, 👍 = 시작/재가동, 👎 = 일시정지, 퀴즈는 손가락 1·2·3개
- **주소:** `/` = 랜딩 페이지(게임 소개: 플레이 방법·조작·캐릭터·구역·퀴즈 맛보기·실시간 TOP 5), `/play` = 게임. 예전 주소 `/landing`은 `next.config.ts`에서 `/`로 영구 리다이렉트한다.
- **로그인(선택):** 구글·카카오 (next-auth v4, JWT 세션). 게스트도 그대로 플레이한다. 로그인하면 기록에 `user_id`가 붙고 계정 최고 기록이 저장돼 다른 기기에서도 해금이 이어진다.
- **화면 흐름:** S1 시작 → S2 인게임(+ S3 보안 퀴즈 게이트) → S4 결과·명예의 전당 TOP 20. 세 화면 모두 [app/play/page.tsx](app/play/page.tsx) 한 페이지 안에서 `screen` 상태로 전환한다.

## 2. 명령어

| 명령 | 설명 |
|---|---|
| `npm install` | 의존성 설치. `postinstall`이 MediaPipe WASM을 `public/mediapipe/wasm`으로 복사한다 |
| `npm run dev` | 개발 서버 http://localhost:3000 (실행 전에 WASM 복사) |
| `npm run build` | WASM 복사 → (DATABASE_URL이 있으면) DB 스키마 적용 → `next build` |
| `npm run lint` / `npx tsc --noEmit` | 린트 / 타입 검사. 테스트 프레임워크는 없다 |
| `npm run env:pull` | Vercel에서 `.env.local`(개발 DB)과 `.env.prod.local`(운영 DB)을 받는다. `vercel login`과 `vercel link`가 먼저 필요하다 |
| `npm run landing:html` | `npm run dev`가 켜진 상태에서 랜딩(`/`)을 파일 하나짜리 `landing.html`(저장소 루트)로 내보낸다. START 링크는 배포된 게임 `/play`(`LANDING_PLAY`로 변경 가능) |
| `npm run db:schema` / `db:schema:prod` | `db/schema.sql`을 개발 DB / 운영 DB에 적용한다. 여러 번 실행해도 안전하다 |

- **Node.js 22 이상**이 필요하다. `scripts/apply_schema.mjs`가 전역 `WebSocket`을 쓰기 때문이다.
- `DATABASE_URL`이 없으면 개발 모드에서는 **메모리 랭킹**(서버를 다시 켜면 초기화)으로 동작한다. 따라서 DB 없이도 `npm install && npm run dev`만으로 바로 실행된다.
- `.env.local` 같은 env 파일은 커밋하지 않는다(`.gitignore`의 `.env*` 규칙). 예시는 `.env.example`에 있다.

## 3. 파일 구조

```
app/
  page.tsx               / 랜딩 페이지 (서버 컴포넌트, 자체 스크롤 컨테이너, START → /play)
  privacy/page.tsx       /privacy 개인정보처리방침 (구글 OAuth 앱 게시에 필요. 저장 항목이 바뀌면 같이 고친다)
  play/page.tsx          /play 게임: S1 시작 / S2 게임 / S4 결과 화면, 손동작 스위치, 점수 전송
  layout.tsx, globals.css
  icon.svg               파비콘 (lib/brand.ts의 로봇과 같은 그림)
  api/badge/route.tsx    GET: 가입 뱃지 PNG (next/og)
  api/games/route.ts     POST: 게임 시작 시 game_id 발급
  api/scores/route.ts    GET: TOP 20 / POST: 점수 등록 (검증 → lib/score_store.js, 로그인 시 user_id 연결)
  api/auth/[...nextauth]/route.ts  next-auth 콜백 (/api/auth/callback/google, /kakao)
  api/me/route.ts        GET: 켜진 로그인 제공자 + 로그인 사용자 + 계정 최고 기록
components/
  GameCanvas.tsx         게임 루프(rAF), 키보드·터치·손동작 입력, 퀴즈·일시정지 창
  game/renderer.ts       Canvas 렌더링: 배경 4구역, 발판, 캐릭터, HUD, 박정용 경로 가이드
  HandCam.tsx            카메라 미리보기 + 손 뼈대, useHandStatus / useHandEvents 훅
  CharacterAvatar.tsx, TechHero.tsx, Leaderboard.tsx
  LoginPanel.tsx         시작 화면 로그인 카드 (구글·카카오 버튼 / 계정 표시·로그아웃)
  landing/QuizDemo.tsx   랜딩용 퀴즈 맛보기 (샘플 3문제, 실제 풀은 lib/quiz.ts)
  landing/TopRunners.tsx 랜딩용 TOP 5 (GET /api/scores 재사용)
hooks/useGameEngine.ts   게임 엔진: 발판 생성, 점프, 에너지, 퀴즈, 해금, 7가지 캐릭터 스킬
lib/
  brand.ts               브랜드 로봇 '폴리' SVG (랜딩 로고·가입 뱃지 공용, ASCII만 사용)
  signup/                가입 뱃지(badge.ts)·메일(mailer.ts, Resend)·명단(sheet.ts 구글 시트, notion.ts 노션)
  auth.ts                next-auth 설정(authOptions), currentUser(), enabledProviders()
  characters.ts          캐릭터 7종 + 스킬 수치 SKILL (클라이언트·서버 공용)
  game_rules.js          닉네임·점수·game_id 검증, 최소 플레이 시간 (화면과 API가 같이 씀)
  score_store.js         DB 접근은 이 파일에서만 한다 (Neon / 개발용 메모리)
  quiz.ts                퀴즈 16문제, 게이트 섹터(30·50·80, 이후 50마다)
  storage.ts             localStorage 래퍼 + 키 이름 모음(KEYS)
  sound.ts, avatars.ts
  hand/classifier.ts     손 랜드마크 → 제스처·손가락 개수 (camera/의 gesture_classifier.py 이식)
  hand/tracker.ts        웹캠 + HandLandmarker 싱글턴, gesture/count 이벤트
db/schema.sql            poly_tech_games, poly_tech_scores(+user_id), poly_tech_users
types/next-auth.d.ts     세션에 user.id / user.provider 타입 추가
scripts/
  apply_schema.mjs       스키마 적용
  copy_mediapipe.mjs     node_modules → public/mediapipe/wasm 복사
  export_landing.mjs     랜딩(/) → landing.html (CSS 인라인, Next 스크립트 제거, 퀴즈·TOP 5는 바닐라 JS)
landing.html             내보낸 단독 랜딩 페이지 (자동 생성. 랜딩을 고치면 다시 만든다)
public/models/hand_landmarker.task   손 인식 모델 (7.8MB, 커밋되어 있음)
public/mediapipe/        WASM 복사본 (자동 생성, 커밋 안 함)
docs/PRD.md, docs/TRD.md
docs/design/             이전 디자인 시안 code.html, screen.png (앱에서 사용하지 않음)
camera/                  원본 파이썬 손동작 인식기 (로컬 참고용, .gitignore에 포함되어 커밋 안 함)
```

## 4. 핵심 규칙과 주의할 점

### 게임 엔진 (`hooks/useGameEngine.ts`)
- 상태는 `stateRef`(뮤터블 객체)에 둔다. React state는 퀴즈 창과 일시정지 표시에만 쓴다. `tick(now, dt)`은 `GameCanvas`의 rAF 루프가 호출한다.
- `Action`은 네 가지다.
  - `left` / `right`: 키보드·터치·손동작 모두 이것을 쓴다. 화면 기준 절대 방향이다.
  - `turn` / `climb`: 바라보는 방향 기준. 지금은 입력에 연결돼 있지 않고 피버 자동 질주(`climb`)에만 쓴다.
- 이동 중에 들어온 입력은 하나까지 `queued`에 저장해 두었다가 착지하면 실행한다.
- 스킬 수치는 `lib/characters.ts`의 `SKILL`에서 바꾼다. 스킬 명세는 TRD §3.3에 있다.
- 손동작 모드(`handMode`)에서는 에너지 감소에 `HAND_DECAY_MUL = 0.6`을 곱한다.
- 해금 기준은 localStorage `poly_tech_best_score`(개인 최고 기록)이다. 개발 모드에서는 설정 창에 '전체 해금' 토글이 있다.
- 개발 모드에서는 콘솔에서 `window.__polyTech()`로 엔진 상태를 볼 수 있다.

### 랭킹 API (TRD §5)
- 게임을 시작할 때 `POST /api/games`로 `game_id`를 받는다. 점수는 `POST /api/scores`로 보낸다.
- 서버는 advisory lock → 중복 제출 확인 → 플레이 시간 검증(DB 시계, `max(1.5s, (score−30)/8 s)`) → 저장 순서로 처리한다.
- 검증 규칙을 바꿀 때는 `lib/game_rules.js` 한 곳만 고친다(화면과 API가 같이 씀).
- 모든 API 응답에 `Cache-Control: no-store`를 붙인다. 운영 환경에서 DB가 없으면 503을 돌려준다.

### 로그인 (TRD §7)
- next-auth **v4**(안정판)를 쓴다. v5는 아직 beta라 쓰지 않았다. 세션은 JWT라 세션 테이블이 없다.
- 키가 있는 제공자만 켜진다(`enabledProviders()`). 키가 하나도 없으면 로그인 카드가 숨겨지고 게스트 전용으로 동작한다.
- 구글은 `openid profile`, 카카오는 `profile_nickname`만 요청한다. 이메일·프로필 사진은 DB에 저장하지 않는다(`display_name`만).
- 처음 로그인할 때 `jwt` 콜백에서 `upsertUser()`로 계정을 만들고 `token.uid`에 `poly_tech_users.id`를 넣는다. 저장소를 못 쓰면 로그인은 되지만 기록 연결만 빠진다(`linked: false`).
- 계정 최고 기록(`best_score`)은 **서버가 검증해 등록한 기록으로만** 올라간다. 화면은 로그인 시 `max(이 기기 기록, 계정 기록)`으로 해금을 맞춘다. 이 기기 기록을 서버로 올리지는 않는다(검증 안 된 값이라서).
- 운영 환경 변수: `NEXTAUTH_SECRET`, `NEXTAUTH_URL=https://poly-tech-adventure.vercel.app`(없으면 Vercel 배포별 주소가 쓰여 OAuth 리디렉션 URI가 안 맞는다), `GOOGLE_CLIENT_ID/SECRET`, `KAKAO_CLIENT_ID`(+`KAKAO_CLIENT_SECRET`). Vercel 미리보기 주소에서는 리디렉션 URI가 달라 로그인이 안 된다.
- 구글 OAuth는 게임 전용 Google Cloud 프로젝트 `poly-tech-adventure`(앱 이름 '폴리의 테크 모험', 외부)를 쓴다. 게시(프로덕션)에는 브랜딩의 홈페이지(`/`)·개인정보처리방침(`/privacy`) 링크가 필요하다. 카카오는 카카오 디벨로퍼스 앱 '폴리의 테크 모험'(ID 1677101), 닉네임 선택 동의, 클라이언트 시크릿 사용.
- `/privacy`는 로그인·랭킹·쿠키·카메라 처리 내용을 적은 공개 페이지다. 저장하는 항목(`db/schema.sql`, `lib/auth.ts`의 요청 권한)을 바꾸면 이 페이지도 같이 고친다.
- 로컬 확인 방법: 가짜 키로 `POST /api/auth/signin/<provider>`의 302 주소(client_id, scope, redirect_uri)를 본다. 실제 로그인은 진짜 키가 필요하다.

### 손동작 조작 (TRD §6)
- `lib/hand/classifier.ts`는 `camera/camera_V1.2/camera/gesture_classifier.py`와 **같은 규칙과 임계값**을 써야 한다. 파이썬 쪽을 바꾸면 여기도 같이 바꾼다.
  - 2026-12-02에 합성 손 3,000개로 비교했을 때 결과가 모두 일치했다.
- 좌표는 거울 기준이다(x → 1 − x, world x 부호 반전). 내가 엄지를 내 오른쪽으로 향하면 `THUMB_RIGHT`이다.
- 이벤트는 "확정값이 바뀔 때"만 보낸다. 같은 방향으로 연달아 가려면 주먹 → 엄지 → 주먹 → 엄지처럼 엄지를 한 번 접었다 펴야 한다.
- 퀴즈 개수(`count`)는 검지~새끼 중 하나라도 펴졌을 때만 센다. 엄지만 세운 주먹이 1번 답으로 읽히지 않게 하기 위해서다.
- WASM은 커밋하지 않는다. 설치된 `@mediapipe/tasks-vision` 버전과 맞추려고 `copy_mediapipe.mjs`가 복사한다. 패키지 버전을 올리면 모델·API 호환성을 확인한다.
- 카메라는 **https 또는 localhost**에서만 켜진다. 휴대폰 테스트는 Vercel 배포 주소에서 한다.

### 화면 레이아웃
- 휴대폰 기준 폭 430px 이하의 카드형 레이아웃이다.
- 시작 화면의 START 버튼과 결과 화면의 버튼은 `sticky bottom-0`으로 화면 아래에 고정되어 있다. 이 sticky가 동작하도록 카드에는 `overflow-hidden`이 아니라 `overflow-clip`을 쓴다.
- 하단 요소에는 `env(safe-area-inset-bottom)` 여백을 준다.
- `globals.css`가 `html, body`에 `overflow: hidden`을 걸어 두었으므로, 스크롤이 필요한 페이지(랜딩 `/`)는 `<main className="h-[100dvh] overflow-y-auto">` 안에서 스크롤한다. 랜딩은 가로 화면 안내(`.rotate-hint`)를 숨긴다.
- `landing.html`의 퀴즈·TOP 5는 React 대신 `export_landing.mjs` 안의 바닐라 스크립트가 그린다. `QuizDemo.tsx`·`TopRunners.tsx`(루트 `id="quiz-demo"`/`"top-runners"`)를 바꾸면 그 스크립트도 맞춘다. 파일로 열면(`file:`) TOP 5 대신 게임 링크를 보여 준다(API에 CORS가 없음).
- 랜딩의 캐릭터·스킬 문구는 `lib/characters.ts`에서 읽는다. 구역 이름(`ZONES`)과 퀴즈 샘플은 랜딩 파일에 따로 적혀 있으니 `renderer.ts`·`quiz.ts`를 바꾸면 같이 맞춘다.
- 색상 토큰은 `tailwind.config.ts`에 있다(배경 `#0B1120`, 시안 `#06B6D4`, 블루 `#3B82F6`, 앰버 `#F59E0B`). 숫자와 영문은 Orbitron, 한글은 Do Hyeon 글꼴을 쓴다.

## 5. 문서와 코드가 다른 곳 (알고 있는 것)
- TRD §1은 "Next.js 14+"라고 적혀 있지만 실제로는 15.5를 쓴다. TRD §2 스키마에는 `game_id`가 빠져 있고, 실제 스키마는 §5와 `db/schema.sql`이 기준이다.
- PRD의 안영휘 스킬은 "15회 오타 없이"라고만 되어 있지만, 코드는 TRD의 "입력 간격 0.4초 이내" 조건을 따른다.
- 퀴즈 오답 패널티는 에너지 −25%이고, 에너지가 0.12 아래로는 내려가지 않는다. 구병모는 패널티를 면제받는다.

## 6. 변경 이력
- **2026-12-05** 브랜드 로봇 '폴리'(`lib/brand.ts`)를 만들어 랜딩 로고, 가입 뱃지, 파비콘(`app/icon.svg`)에 적용했다.
- **2026-12-05** 키보드·터치 조작을 TURN/CLIMB에서 화면 기준 왼쪽/오른쪽으로 바꿨다(Space/Enter 단축키 제거). 캐릭터 선택에 🎲 랜덤 카드를 추가했다(4열 그리드).
- **2026-12-05** 캐릭터 임성국(`lim_sg`, 60 해금, 스킬 '헤비 웨이트')을 박정용과 길완제 사이에 추가했다. 길완제·안영휘·구병모 해금을 80·100·120으로 옮겼다. 가입 뱃지(`/api/badge`, `lib/signup/*`)와 Resend 메일, 가입자 명단(구글 시트·노션 DB)을 추가했다. 구글 로그인에 `email` 권한을 추가했다(이메일은 DB·쿠키에 저장 안 함).
- **2026-12-02** 랜딩 페이지 `/landing`을 추가했다(`app/landing/page.tsx`, `components/landing/*`, `globals.css`의 `landing-*` 애니메이션). 단독 HTML 내보내기(`npm run landing:html` → `landing.html`)를 추가했다.
- **2026-12-03** 개인정보처리방침 `/privacy`를 추가하고 랜딩 푸터와 로그인 카드에 링크했다. 구글 OAuth를 게임 전용 프로젝트로 옮겼다.
- **2026-12-03** 구글·카카오 로그인(선택)을 추가했다(next-auth v4, `poly_tech_users`, `poly_tech_scores.user_id`, `/api/me`, `LoginPanel`).
- **2026-12-03** 랜딩을 첫 화면(`/`)으로 옮기고 게임을 `/play`로 옮겼다. `/landing` → `/` 영구 리다이렉트(`next.config.ts`).
- **2026-12-02** 손동작(카메라) 조작을 추가했다(`lib/hand/*`, `components/HandCam.tsx`, 엔진 `left`/`right` 액션, TRD §6). 휴대폰에서 START 버튼이 화면 아래로 잘리던 문제를 고쳤다(sticky 하단 버튼, 헤더 축소, safe-area). TRD 마크다운 형식을 정리했다. 이 CLAUDE.md와 README.md를 새로 만들었다.
- **이전 커밋:** 랭킹 API를 game_id 방식으로 재구성했다(advisory lock). Vercel 함수 리전을 sin1로 설정했다. 스마트 물류 테마와 캐릭터 6종 스킬을 넣었다.
