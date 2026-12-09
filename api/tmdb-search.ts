/**
 * TMDB 영화 검색 프록시. GET /api/tmdb-search?q=기생충
 *
 * TMDB 토큰을 브라우저 번들에 싣지 않으려고 서버를 한 번 거친다.
 * 영화를 등록할 수 있는 사람(로그인한 회원)만 쓰도록 Supabase 토큰을 확인한다 —
 * 그렇지 않으면 누구나 우리 TMDB 할당량을 대신 쓸 수 있다.
 */
import { type ApiRequest, type ApiResponse, bearerToken, readEnv } from './_lib/http.js';
import { parseSearchQuery, toSearchResults } from './_lib/tmdb.js';

const TMDB_SEARCH_URL = 'https://api.themoviedb.org/3/search/movie';
const TIMEOUT_MS = 8_000;

async function isSignedIn(token: string, supabaseUrl: string, anonKey: string): Promise<boolean> {
  const result = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return result.ok;
}

export default async function handler(request: ApiRequest, response: ApiResponse): Promise<void> {
  if (request.method !== 'GET') {
    response.status(405).json({ error: 'method not allowed' });
    return;
  }

  const token = bearerToken(request);
  if (token === null) {
    response.status(401).json({ error: 'sign in required' });
    return;
  }

  const supabaseUrl = readEnv('VITE_SUPABASE_URL');
  const anonKey = readEnv('VITE_SUPABASE_ANON_KEY');
  const tmdbToken = readEnv('TMDB_READ_TOKEN');
  if (supabaseUrl === null || anonKey === null || tmdbToken === null) {
    console.error('[tmdb-search] VITE_SUPABASE_URL · VITE_SUPABASE_ANON_KEY · TMDB_READ_TOKEN 중 비어 있는 값이 있습니다.');
    response.status(500).json({ error: 'server misconfigured' });
    return;
  }

  try {
    if (!(await isSignedIn(token, supabaseUrl, anonKey))) {
      response.status(401).json({ error: 'sign in required' });
      return;
    }

    const query = parseSearchQuery(request.query.q);
    if (query === null) {
      response.status(400).json({ error: 'query must be 1-100 characters' });
      return;
    }

    const params = new URLSearchParams({ query, language: 'ko-KR', include_adult: 'false', page: '1' });
    const result = await fetch(`${TMDB_SEARCH_URL}?${params.toString()}`, {
      headers: { Authorization: `Bearer ${tmdbToken}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!result.ok) {
      console.error(`[tmdb-search] TMDB 응답 ${result.status}`);
      response.status(502).json({ error: 'tmdb unavailable' });
      return;
    }

    response.setHeader('Cache-Control', 'private, max-age=300');
    response.status(200).json({ results: toSearchResults(await result.json()) });
  } catch (error) {
    console.error('[tmdb-search] 요청 실패', error instanceof Error ? error.message : 'unknown');
    response.status(502).json({ error: 'search failed' });
  }
}
