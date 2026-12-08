/**
 * TMDB 검색 응답을 앱이 쓰는 모양으로 바꾸는 순수 함수.
 * 외부 응답이므로 필드마다 모양을 확인하고, 어긋난 항목은 버린다.
 */

export interface TmdbSearchResult {
  tmdbId: number;
  title: string;
  originalTitle: string;
  releaseYear: number | null;
  /** TMDB 이미지 경로. 예: '/abc.jpg'. 호스트는 클라이언트가 붙인다. */
  posterPath: string | null;
  overview: string;
}

const MAX_QUERY_LENGTH = 100;
const MAX_RESULTS = 10;
const POSTER_PATH = /^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/;

export function parseSearchQuery(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const query = raw.trim();
  if (query === '' || [...query].length > MAX_QUERY_LENGTH) return null;
  return query;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function releaseYear(value: unknown): number | null {
  const match = /^(\d{4})-/.exec(text(value));
  return match?.[1] === undefined ? null : Number(match[1]);
}

function toResult(item: unknown): TmdbSearchResult | null {
  if (!isRecord(item)) return null;
  const id = item.id;
  const title = text(item.title);
  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0 || title === '') return null;

  const posterPath = text(item.poster_path);
  return {
    tmdbId: id,
    title,
    originalTitle: text(item.original_title),
    releaseYear: releaseYear(item.release_date),
    posterPath: POSTER_PATH.test(posterPath) ? posterPath : null,
    overview: text(item.overview),
  };
}

export function toSearchResults(body: unknown): TmdbSearchResult[] {
  if (!isRecord(body) || !Array.isArray(body.results)) return [];
  return body.results
    .map(toResult)
    .filter((movie): movie is TmdbSearchResult => movie !== null)
    .slice(0, MAX_RESULTS);
}
