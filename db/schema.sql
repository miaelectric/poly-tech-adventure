-- 폴리의 테크 모험 DB 스키마 (Neon Postgres)
-- 여러 번 실행해도 안전하다 (IF NOT EXISTS). 적용: npm run db:schema / npm run db:schema:prod
-- 다른 게임과 같은 DB를 써도 겹치지 않도록 모든 테이블에 poly_tech_ 접두사를 붙인다.

-- 게임 세션: POST /api/games 가 발급한 game_id 와 시작 시각 (플레이 시간 검증용)
CREATE TABLE IF NOT EXISTS poly_tech_games (
  game_id      UUID PRIMARY KEY,
  started_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_poly_tech_games_started ON poly_tech_games (started_at);

-- 점수 기록 (docs/TRD.md §2)
CREATE TABLE IF NOT EXISTS poly_tech_scores (
  id           SERIAL PRIMARY KEY,
  player_name  VARCHAR(50) NOT NULL,
  score        INTEGER NOT NULL CHECK (score > 0),
  character_id VARCHAR(30) NOT NULL DEFAULT 'e_human',
  created_at   TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
-- game_id: 한 게임당 기록 1개 (이전 버전에서 만든 테이블에도 컬럼 추가)
ALTER TABLE poly_tech_scores ADD COLUMN IF NOT EXISTS game_id UUID REFERENCES poly_tech_games (game_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_poly_tech_scores_game_id ON poly_tech_scores (game_id);

-- 랭킹 정렬(점수 내림차순, 동점이면 먼저 달성한 순)과 같은 순서의 인덱스
CREATE INDEX IF NOT EXISTS idx_poly_tech_scores_score ON poly_tech_scores (score DESC, created_at ASC, id ASC);

-- 로그인 사용자 (구글·카카오, next-auth). 이메일·프로필 사진은 저장하지 않는다.
-- best_score: 서버가 검증해 등록한 기록 중 최고값 (기기를 바꿔도 해금 유지)
CREATE TABLE IF NOT EXISTS poly_tech_users (
  id                  SERIAL PRIMARY KEY,
  provider            VARCHAR(20)  NOT NULL,
  provider_account_id VARCHAR(100) NOT NULL,
  display_name        VARCHAR(50),
  best_score          INTEGER NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_account_id)
);
-- 로그인한 상태로 등록한 기록은 계정과 연결 (게스트 기록은 NULL)
ALTER TABLE poly_tech_scores ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES poly_tech_users (id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_poly_tech_scores_user ON poly_tech_scores (user_id);

-- 가입 뱃지: 뱃지 번호는 poly_tech_users.id, 발급일은 created_at. 메일을 보낸 시각만 따로 기록(중복 발송 방지)
ALTER TABLE poly_tech_users ADD COLUMN IF NOT EXISTS badge_mailed_at TIMESTAMPTZ;
-- 가입자 명단(구글 시트·노션)에 적은 시각. 비어 있으면 다음 로그인 때 적는다(기존 가입자 포함)
ALTER TABLE poly_tech_users ADD COLUMN IF NOT EXISTS signup_listed_at TIMESTAMPTZ;
