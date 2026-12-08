-- qu4w — 스키마
--
-- Supabase 대시보드의 SQL Editor 에 그대로 붙여 실행한다. 여러 번 돌려도 같은 결과가 되도록
-- 정책·트리거·뷰는 drop ... if exists 후 다시 만들고, 테이블은 create table if not exists 로 보존한다.
--
-- 접근 원칙 (docs/adr/0001-supabase-auth-and-rls.md)
--   읽기: 누구나 (anon 포함)
--   쓰기: 로그인한 회원만, 그리고 자기 글만 — RLS 가 auth.uid() 로 강제한다

-- ---------------------------------------------------------------------------
-- 회원 프로필
-- ---------------------------------------------------------------------------
-- auth.users 는 이메일 등 민감한 정보를 담고 있어 공개할 수 없다.
-- 리뷰·질문 옆에 보일 닉네임만 이 테이블에 따로 둔다.

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nickname   text not null unique
             check (char_length(nickname) between 2 and 20 and nickname = btrim(nickname)),
  created_at timestamptz not null default now()
);

-- 가입하면 프로필이 자동으로 생긴다. 닉네임은 가입 요청의 user_metadata.nickname 에서 온다.
-- 닉네임이 비었거나 겹치면 이 insert 가 실패하고, 가입 자체가 함께 취소된다.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, btrim(new.raw_user_meta_data ->> 'nickname'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 영화
-- ---------------------------------------------------------------------------
-- 회원이 TMDB 에서 골라 등록한다. 같은 영화가 두 번 등록되지 않도록 tmdb_id 가 유일하다.
-- 등록 뒤에는 고치거나 지우는 화면이 없다. 정리는 대시보드에서 한다.

create table if not exists public.movies (
  id             uuid primary key default gen_random_uuid(),
  tmdb_id        integer not null unique check (tmdb_id > 0),
  title          text not null check (char_length(title) between 1 and 300),
  original_title text not null default '' check (char_length(original_title) <= 300),
  release_year   smallint check (release_year between 1870 and 2100),
  -- TMDB 이미지 경로만 받는다. 호스트는 클라이언트가 붙이므로 임의 URL 이 끼어들 수 없다.
  poster_path    text check (poster_path ~ '^/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$'),
  overview       text not null default '' check (char_length(overview) <= 5000),
  -- 등록한 회원. 탈퇴하면 영화는 남기고 등록자만 비운다.
  created_by     uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now()
);

create index if not exists movies_created_at_idx on public.movies (created_at desc);

-- ---------------------------------------------------------------------------
-- 리뷰 (별점 + 한 줄 평)
-- ---------------------------------------------------------------------------
-- 한 회원은 한 영화에 리뷰 하나만 남긴다. 다시 쓰면 고치는 것이다.
-- 별점은 반 별 단위 정수다 — 별 3.5개 = 7.

create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  movie_id   uuid not null references public.movies (id) on delete cascade,
  author_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  score      smallint not null check (score between 1 and 10),
  body       text not null default '' check (char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_one_per_member unique (movie_id, author_id)
);

create index if not exists reviews_movie_idx on public.reviews (movie_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 질문
-- ---------------------------------------------------------------------------
-- 영화를 두고 나누고 싶은 질문. 답글은 없다. 쓴 사람만 지울 수 있다.

create table if not exists public.questions (
  id         uuid primary key default gen_random_uuid(),
  movie_id   uuid not null references public.movies (id) on delete cascade,
  author_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body       text not null check (char_length(btrim(body)) between 2 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists questions_movie_idx on public.questions (movie_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 리뷰 수정 시각
-- ---------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reviews_touch_updated_at on public.reviews;
create trigger reviews_touch_updated_at
  before update on public.reviews
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 영화 목록용 요약 뷰
-- ---------------------------------------------------------------------------
-- 목록 화면이 영화마다 리뷰를 따로 세지 않도록 평균과 개수를 한 번에 낸다.
-- security_invoker 라서 부르는 사람의 RLS 를 그대로 따른다.

drop view if exists public.movie_summaries;
create view public.movie_summaries
with (security_invoker = true)
as
select
  m.id,
  m.tmdb_id,
  m.title,
  m.original_title,
  m.release_year,
  m.poster_path,
  m.overview,
  m.created_at,
  coalesce(r.review_count, 0)   as review_count,
  r.average_score,
  coalesce(q.question_count, 0) as question_count
from public.movies m
left join (
  select movie_id, count(*)::int as review_count, avg(score)::float8 as average_score
  from public.reviews
  group by movie_id
) r on r.movie_id = m.id
left join (
  select movie_id, count(*)::int as question_count
  from public.questions
  group by movie_id
) q on q.movie_id = m.id;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles  enable row level security;
alter table public.movies    enable row level security;
alter table public.reviews   enable row level security;
alter table public.questions enable row level security;

-- 프로필: 누구나 읽는다. 생성은 트리거(security definer)가 하므로 insert 정책이 없다.
drop policy if exists "profiles 누구나 읽기" on public.profiles;
create policy "profiles 누구나 읽기" on public.profiles
  for select to anon, authenticated using (true);

-- 영화: 누구나 읽고, 회원은 자기 이름으로 등록한다.
drop policy if exists "movies 누구나 읽기" on public.movies;
create policy "movies 누구나 읽기" on public.movies
  for select to anon, authenticated using (true);

drop policy if exists "movies 회원 등록" on public.movies;
create policy "movies 회원 등록" on public.movies
  for insert to authenticated with check (created_by = (select auth.uid()));

-- 리뷰: 누구나 읽고, 자기 리뷰만 쓰고 고치고 지운다.
drop policy if exists "reviews 누구나 읽기" on public.reviews;
create policy "reviews 누구나 읽기" on public.reviews
  for select to anon, authenticated using (true);

drop policy if exists "reviews 본인 작성" on public.reviews;
create policy "reviews 본인 작성" on public.reviews
  for insert to authenticated with check (author_id = (select auth.uid()));

drop policy if exists "reviews 본인 수정" on public.reviews;
create policy "reviews 본인 수정" on public.reviews
  for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

drop policy if exists "reviews 본인 삭제" on public.reviews;
create policy "reviews 본인 삭제" on public.reviews
  for delete to authenticated using (author_id = (select auth.uid()));

-- 질문: 누구나 읽고, 자기 질문만 쓰고 지운다. 수정은 없다.
drop policy if exists "questions 누구나 읽기" on public.questions;
create policy "questions 누구나 읽기" on public.questions
  for select to anon, authenticated using (true);

drop policy if exists "questions 본인 작성" on public.questions;
create policy "questions 본인 작성" on public.questions
  for insert to authenticated with check (author_id = (select auth.uid()));

drop policy if exists "questions 본인 삭제" on public.questions;
create policy "questions 본인 삭제" on public.questions
  for delete to authenticated using (author_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Data API 권한
-- ---------------------------------------------------------------------------
-- 최근 Supabase 프로젝트는 새 테이블을 Data API 에 자동으로 열어주지 않는다.
-- RLS 와 별개로 필요한 권한만 명시한다. 리뷰는 별점과 본문만 고칠 수 있다 —
-- 다른 영화로 옮기거나 작성자를 바꾸는 update 는 권한 단계에서 막힌다.

revoke all on public.profiles, public.movies, public.reviews, public.questions, public.movie_summaries
  from anon, authenticated;

grant select on public.profiles, public.movies, public.reviews, public.questions, public.movie_summaries
  to anon, authenticated;

grant insert (tmdb_id, title, original_title, release_year, poster_path, overview)
  on public.movies to authenticated;

grant insert (movie_id, score, body) on public.reviews to authenticated;
grant update (score, body)           on public.reviews to authenticated;
grant delete                         on public.reviews to authenticated;

grant insert (movie_id, body) on public.questions to authenticated;
grant delete                  on public.questions to authenticated;

-- public 스키마의 함수는 Data API 의 RPC 로도 노출된다. 트리거 전용이므로 직접 부를 수 없게 한다.
revoke execute on function public.handle_new_user()  from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
