import { supabase } from '~/shared/api';
import { isUniqueViolation, unwrap } from '~/shared/lib';
import type { Meeting } from '../model/meeting';
import type { MovieSort, MovieSummary, NewMovie } from '../model/types';
import { type MovieSummaryRow, toMeetingUpdate, toMovieInsert, toMovieSummary } from './rows';

export async function listMovieSummaries(sort: MovieSort): Promise<MovieSummary[]> {
  const base = supabase.from('movie_summaries').select('*');
  const ordered =
    sort === 'rating'
      ? base
          .order('average_score', { ascending: false, nullsFirst: false })
          .order('review_count', { ascending: false })
      : base.order('created_at', { ascending: false });
  const rows = unwrap(await ordered.returns<MovieSummaryRow[]>(), '영화 목록 조회');
  return rows.map(toMovieSummary);
}

/** 없는 영화면 null. 잘못된 주소로 들어온 경우를 화면이 구분할 수 있게 한다. */
export async function getMovieSummary(id: string): Promise<MovieSummary | null> {
  const result = await supabase
    .from('movie_summaries')
    .select('*')
    .eq('id', id)
    .maybeSingle<MovieSummaryRow>();
  if (result.error !== null) unwrap(result, '영화 조회');
  return result.data === null ? null : toMovieSummary(result.data);
}

export async function findMovieIdByTmdbId(tmdbId: number): Promise<string | null> {
  const result = await supabase
    .from('movies')
    .select('id')
    .eq('tmdb_id', tmdbId)
    .maybeSingle<{ id: string }>();
  if (result.error !== null) unwrap(result, '등록 여부 확인');
  return result.data?.id ?? null;
}

export interface RegisterInput {
  movie: NewMovie;
  meeting: Meeting;
}

export interface RegisterResult {
  id: string;
  /** 다른 회원이 먼저 등록해 둔 영화였는가 */
  alreadyRegistered: boolean;
}

/**
 * 영화를 등록한다. 이미 있으면 새로 만들지 않고 있던 영화를 돌려준다.
 * 먼저 찾아보고, 그 사이 누가 등록해 유일 제약에 걸리면 한 번 더 찾는다.
 * 이미 있던 영화면 모임 정보는 쓰이지 않는다 — 먼저 등록한 회원의 모임이 그대로다.
 */
export async function registerMovie({ movie, meeting }: RegisterInput): Promise<RegisterResult> {
  const existing = await findMovieIdByTmdbId(movie.tmdbId);
  if (existing !== null) return { id: existing, alreadyRegistered: true };

  const result = await supabase.from('movies').insert(toMovieInsert(movie, meeting)).select('id').single<{ id: string }>();
  if (isUniqueViolation(result.error)) {
    const raced = await findMovieIdByTmdbId(movie.tmdbId);
    if (raced !== null) return { id: raced, alreadyRegistered: true };
  }
  return { id: unwrap(result, '영화 등록').id, alreadyRegistered: false };
}

/**
 * 영화를 지운다. 리뷰와 질문도 DB 에서 함께 지워진다(on delete cascade).
 * 등록한 회원이 아니면 RLS 가 아무 행도 지우지 않으므로 single() 이 실패한다.
 */
export async function deleteMovie(id: string): Promise<void> {
  const result = await supabase.from('movies').delete().eq('id', id).select('id').single();
  unwrap(result, '영화 삭제');
}

/** 모임 정보만 고친다. 등록한 회원이 아니면 RLS 가 아무 행도 고치지 않으므로 single() 이 실패한다. */
export async function updateMeeting(id: string, meeting: Meeting): Promise<void> {
  const result = await supabase
    .from('movies')
    .update(toMeetingUpdate(meeting))
    .eq('id', id)
    .select('id')
    .single();
  unwrap(result, '모임 정보 수정');
}
