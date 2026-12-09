# qu4w

회원이 영화를 등록하고, 등록된 영화에 별점과 리뷰를 남기고, 영화를 두고 나누고 싶은 질문을 올리는 사이트.

- 용어는 [CONTEXT.md](./CONTEXT.md)에 정리되어 있습니다. 코드를 고치기 전에 먼저 읽으세요.
- 되돌리기 어려운 결정은 [docs/adr/](./docs/adr/)에 있습니다.

## 무엇을 할 수 있나

| 누가   | 할 수 있는 일                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------ |
| 방문자 | 로그인하거나, 초대 코드로 가입한다. 그 밖의 화면과 데이터는 볼 수 없다                                             |
| 회원   | 영화 목록·상세, 별점 분포, 리뷰, 질문을 읽는다 · TMDB 에서 찾아 영화를 등록하고 모임 날짜·시간·장소를 정한다 · 자기가 등록한 영화의 모임을 고치고, 영화를 지운다 · 영화마다 리뷰 하나(별점 + 한 줄 평)를 남기고 고치고 지운다 · 질문을 올리고 고치고 지운다 |

권한은 화면이 아니라 DB 가 강제합니다(Supabase RLS). → [ADR-0001](./docs/adr/0001-supabase-auth-and-rls.md) · [ADR-0003](./docs/adr/0003-members-only-with-invite-code.md)

## 스택

| 영역       | 사용                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| 프론트엔드 | Vite · React 19 · TypeScript · TanStack Query · React Router                                                             |
| 구조       | Feature-Sliced Design (아래 **구조** 참고)                                                                               |
| 데이터     | Supabase — Postgres, RLS, Auth(이메일·비밀번호), `@supabase/supabase-js`                                                 |
| 배포       | Vercel — 정적 호스팅 + `api/` 서버 함수 + 크론                                                                           |
| 영화 정보  | TMDB — 서버 함수를 거쳐 부르므로 토큰이 번들에 실리지 않습니다 → [ADR-0002](./docs/adr/0002-tmdb-via-server-function.md) |

## 시작하기

### 1. 의존성

```bash
pnpm install
```

### 2. Supabase

1. 새 프로젝트를 만들고, **SQL Editor** 에 [`supabase/schema.sql`](./supabase/schema.sql) 을 그대로 붙여 실행합니다. 테이블 넷(`profiles` · `movies` · `reviews` · `questions`), 요약 뷰 `movie_summaries`, RLS 정책, 가입 시 초대 코드를 확인하고 프로필을 만드는 트리거가 한 번에 만들어집니다. 여러 번 돌려도 같은 결과가 됩니다.
2. **초대 코드를 넣습니다.** 코드가 하나도 없으면 아무도 가입할 수 없습니다. 같은 SQL Editor 에서 실행하고, 코드는 회원에게만 공유합니다(8자 이상).
   ```sql
   insert into private.invite_codes (code) values ('여기에-초대-코드');
   ```
   코드를 바꿀 때는 새 코드를 넣고 `delete from private.invite_codes where code = '옛-코드';` 로 옛 코드를 지웁니다.
3. **Authentication > Sign In / Providers > Email** 에서 이메일 가입이 켜져 있는지 확인합니다.
4. **가입 확인 메일을 쓸지 정합니다.** 같은 화면의 **Confirm email** 옵션입니다.
   - **끄면** 가입 즉시 로그인됩니다. 지인끼리 쓰는 사이트라면 이쪽이 간단합니다.
   - **켜면** Supabase 기본 메일 발송기로는 시간당 몇 통만 보낼 수 있고, 프로젝트 팀원 주소로만 갈 수 있습니다. 실제로 운영하려면 **Authentication > Emails > SMTP Settings** 에 외부 SMTP(Resend 등)를 붙여야 합니다.
5. **Authentication > URL Configuration** 의 **Site URL** 에 배포 주소를, **Redirect URLs** 에 `http://localhost:5174` 와 배포 주소를 넣습니다. 가입 확인 메일의 링크가 이 주소로 돌아옵니다.

| 환경변수                 | 대시보드 위치                                        |
| ------------------------ | ---------------------------------------------------- |
| `VITE_SUPABASE_URL`      | **Settings > Data API** 의 Project URL               |
| `VITE_SUPABASE_ANON_KEY` | **Settings > API Keys** 의 `anon` (= publishable) 키 |

`service_role` 키는 쓰지 않습니다. 어디에도 넣지 마세요.

### 3. TMDB

1. [themoviedb.org](https://www.themoviedb.org) 에 가입하고 **Settings > API** 에서 API 를 신청합니다(무료, 개인 용도).
2. **API Read Access Token**(긴 JWT, v4 토큰)을 복사해 `TMDB_READ_TOKEN` 에 넣습니다. 짧은 "API Key"(v3)가 아닙니다.

TMDB 이용 약관상 출처 표기가 필요합니다. 모든 화면의 푸터(약관 원문 문장 + `public/tmdb-logo.svg` 공식 로고)에 들어가 있으니 지우지 마세요.

### 4. 환경변수와 실행

```bash
cp .env.example .env.local   # 값을 채운다
pnpm dev                     # http://localhost:5174
```

`pnpm dev` 는 `api/` 의 서버 함수도 함께 돌립니다(`vite.config.ts` 의 개발용 미들웨어). `vercel dev` 는 필요 없습니다.

`VITE_` 로 시작하는 두 값은 시작할 때 [`src/shared/config/env.ts`](./src/shared/config/env.ts) 가 검사합니다. 비어 있으면 어느 값인지 말하며 멈춥니다. 값을 고친 뒤에는 개발 서버를 다시 띄우세요.

## 배포 (Vercel)

1. 저장소를 Vercel 에 연결합니다. 프레임워크는 Vite 로 자동 인식됩니다.
2. **Settings > Environment Variables** 에 `VITE_SUPABASE_URL` · `VITE_SUPABASE_ANON_KEY` · `TMDB_READ_TOKEN` 을 넣습니다. `CRON_SECRET` 은 선택입니다.
3. 배포 주소를 Supabase 의 **Site URL** 과 **Redirect URLs** 에 추가합니다.

SPA 리라이트, 보안 헤더, CSP 는 [`vercel.json`](./vercel.json) 에 있습니다. CSP 는 Supabase(`*.supabase.co`), TMDB 포스터(`image.tmdb.org`), 서체 CDN 만 엽니다. 다른 외부 리소스를 들이면 여기도 함께 고쳐야 합니다.

### Supabase 깨우기

Supabase 무료 티어는 7일간 요청이 없으면 일시정지되므로, `vercel.json` 의 `crons` 가 매일 12:00 KST 에 [`/api/ping`](./api/ping.ts) 을 불러 빈 함수 `public.ping()` 을 호출합니다. 테이블은 회원만 읽을 수 있어 이 함수만 anon 에게 열어 둡니다. 실패는 함수 로그에 `[ping]` 으로 남습니다.

## 운영

- **영화 정리**: 잘못 등록된 영화를 지우는 화면은 없습니다. **Table Editor > `movies`** 에서 행을 지우면 그 영화의 리뷰와 질문도 함께 지워집니다(`on delete cascade`).
- **회원 정리**: **Authentication > Users** 에서 지우면 프로필, 리뷰, 질문이 함께 지워집니다. 그 회원이 등록한 영화는 남습니다.
- **닉네임 변경**: 화면이 없습니다. **Table Editor > `profiles`** 의 `nickname` 과 **Authentication > Users** 의 user metadata 를 함께 고칩니다. 헤더는 metadata 를, 리뷰 옆 이름은 `profiles` 를 읽습니다.

## 스크립트

| 명령                 | 하는 일                                                     |
| -------------------- | ----------------------------------------------------------- |
| `pnpm dev`           | 개발 서버 + `api/` 함수 (http://localhost:5174)             |
| `pnpm build`         | 타입 검사 후 프로덕션 빌드                                  |
| `pnpm preview`       | 빌드 결과물을 로컬에서 서빙 (`api/` 는 돌지 않음)           |
| `pnpm test`          | 단위 테스트 — `shared/lib`, 엔티티 `model`·row 변환, `api/` |
| `pnpm test:coverage` | 커버리지 리포트 (`coverage/index.html`)                     |
| `pnpm typecheck`     | 타입 검사만                                                 |
| `pnpm lint:fsd`      | FSD 레이어 경계 검사 (steiger)                              |

## 구조

[Feature-Sliced Design](https://feature-sliced.design) 을 따릅니다. 레이어는 위에서 아래로만 의존합니다 — `app → pages → widgets → features → entities → shared`.

```
src/
├── app/        프로바이더, 라우트 표, 전역 스타일과 디자인 토큰
├── pages/      home · movie · movie-new · sign-in · sign-up
├── widgets/    app-header · review-board · question-board
├── features/   auth · register-movie · write-review · ask-question
├── entities/   movie · review · question · viewer(로그인 상태)
└── shared/     ui · lib · api(Supabase 클라이언트) · config

api/            Vercel 서버 함수 — tmdb-search(TMDB 프록시) · ping(크론). _lib/ 는 함수가 아닌 공용 코드
supabase/       schema.sql
docs/adr/       결정 기록
```

슬라이스는 `index.ts` 하나만 밖으로 내놓습니다. 엔티티의 데이터 접근은 각 슬라이스의 `api` 세그먼트에 있고, 리뷰·질문을 바꾸는 mutation 은 영화 요약(평균 별점·개수)까지 무효화해야 하므로 엔티티가 아니라 feature 에 둡니다.

## 막힐 때

| 증상                                | 원인                                                                                                                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "영화 목록 조회에 실패했습니다"     | 브라우저 Network 탭의 `/rest/v1/movie_summaries` 응답을 봅니다. `404` 는 `schema.sql` 미실행, `401` 은 키 문제, `403`(`permission denied`)은 로그인이 풀렸거나 GRANT 누락 — 다시 로그인해 보고, 그래도 같으면 `schema.sql` 을 다시 실행하세요. |
| 가입하면 "초대 코드가 맞지 않아요"  | `select code from private.invite_codes;` 로 코드가 들어 있는지 확인하세요. 비어 있으면 아무도 가입할 수 없습니다(**Supabase 2번**).                                                         |
| 가입하면 "요청을 처리하지 못했어요" | 가입 트리거가 실패했을 수 있습니다. Supabase **Logs > Postgres** 에서 `require_invite_code` · `handle_new_user` 오류를 확인하세요. `check_sign_up` 이 404 면 `schema.sql` 을 다시 실행하세요. |
| 가입했는데 확인 메일이 안 옴        | 기본 메일 발송기의 한도입니다. 위 **Supabase 4번** 을 보세요.                                                                                                                              |
| 영화 검색이 "검색에 실패했어요"     | 함수 로그의 `[tmdb-search]` 를 봅니다. `500` 은 `TMDB_READ_TOKEN` 누락, `502` 는 TMDB 가 토큰을 거절(v3 키를 넣은 경우가 흔함)한 것입니다.                                                 |
| 포스터가 안 뜸 (배포 환경만)        | CSP `img-src` 를 확인하세요.                                                                                                                                                               |
| 배포 후 새로고침하면 404            | `vercel.json` 의 `rewrites` 를 확인하세요. `/api/` 는 리라이트에서 빠져 있어야 합니다.                                                                                                     |

## 디자인

심야 상영관. 검정 바탕 위에 보라 조명 하나. 포스터가 화면의 색을 맡고 바탕은 물러나 있습니다.

- 색은 **검정**(바탕·표면·선·글자)과 **보라**(버튼·현재 위치·별점) 두 갈래뿐입니다. 빨강은 삭제 같은 되돌릴 수 없는 행동에만 씁니다.
- 본문 서체는 영문 Roboto, 한글 Noto Sans KR. 제목은 굵기와 좁은 자간으로 구분합니다.
- 다크 단일 톤입니다.

UI 는 [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) 로 만듭니다.

- 색·모서리 토큰은 [`src/app/styles/global.css`](./src/app/styles/global.css) 에 shadcn 규약 이름(`--primary`, `--muted` …)으로 있습니다. 별점 색만 `--rating` 으로 따로 둡니다.
- 기본 부품(Button, Input, Card, AlertDialog, Tabs …)은 `src/shared/ui/` 의 소문자 파일입니다. 새 부품은 `pnpm dlx shadcn@latest add <name>` 으로 받고 `src/shared/ui/index.ts` 에서 내보냅니다.
- 사이트 전용 조합 부품(Page, StarRow, DeleteButton, InputField …)은 같은 폴더의 대문자 파일이며, 기본 부품을 엮어 만듭니다. 화면 코드는 컴포넌트별 CSS 파일 없이 Tailwind 유틸리티만 씁니다.
