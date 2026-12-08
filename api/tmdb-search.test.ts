import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from './tmdb-search';

interface Captured {
  status: number;
  body: unknown;
  headers: Record<string, string>;
}

function call(request: { method?: string; headers?: Record<string, string>; query?: Record<string, string> }) {
  const captured: Captured = { status: 0, body: undefined, headers: {} };
  const response = {
    status(code: number) {
      captured.status = code;
      return response;
    },
    setHeader(key: string, value: string) {
      captured.headers[key] = value;
      return response;
    },
    json(body: unknown) {
      captured.body = body;
    },
  };
  return handler(
    { method: 'GET', headers: {}, query: {}, ...request },
    response,
  ).then(() => captured);
}

const authed = { authorization: 'Bearer user-token' };

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://proj.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
  vi.stubEnv('TMDB_READ_TOKEN', 'tmdb');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function mockFetch(routes: { auth: number; tmdb?: { status: number; body?: unknown } }) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes('/auth/v1/user')) {
      return new Response('{}', { status: routes.auth });
    }
    const tmdb = routes.tmdb ?? { status: 200, body: { results: [] } };
    return new Response(JSON.stringify(tmdb.body ?? {}), { status: tmdb.status });
  });
}

describe('GET /api/tmdb-search', () => {
  it('GET 이 아니면 405', async () => {
    const result = await call({ method: 'POST' });
    expect(result.status).toBe(405);
  });

  it('로그인 토큰이 없으면 TMDB 를 부르지 않고 401', async () => {
    const fetchSpy = mockFetch({ auth: 200 });
    const result = await call({ query: { q: '기생충' } });
    expect(result.status).toBe(401);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('Supabase 가 토큰을 거절하면 401', async () => {
    mockFetch({ auth: 401 });
    const result = await call({ headers: authed, query: { q: '기생충' } });
    expect(result.status).toBe(401);
  });

  it('검색어가 비면 400', async () => {
    mockFetch({ auth: 200 });
    const result = await call({ headers: authed, query: { q: ' ' } });
    expect(result.status).toBe(400);
  });

  it('TMDB 결과를 바꿔서 돌려주고, 한국어로 검색한다', async () => {
    const fetchSpy = mockFetch({
      auth: 200,
      tmdb: { status: 200, body: { results: [{ id: 1, title: '괴물', original_title: 'The Host', release_date: '2006-07-27', poster_path: null, overview: '' }] } },
    });
    const result = await call({ headers: authed, query: { q: '괴물' } });

    expect(result.status).toBe(200);
    expect(result.body).toEqual({
      results: [{ tmdbId: 1, title: '괴물', originalTitle: 'The Host', releaseYear: 2006, posterPath: null, overview: '' }],
    });
    const tmdbUrl = String(fetchSpy.mock.calls[1]?.[0]);
    expect(tmdbUrl).toContain('language=ko-KR');
    expect(tmdbUrl).toContain(`query=${encodeURIComponent('괴물')}`);
  });

  it('TMDB 가 실패하면 502', async () => {
    mockFetch({ auth: 200, tmdb: { status: 503 } });
    const result = await call({ headers: authed, query: { q: '괴물' } });
    expect(result.status).toBe(502);
  });

  it('TMDB 토큰이 설정되지 않았으면 500', async () => {
    vi.stubEnv('TMDB_READ_TOKEN', '');
    mockFetch({ auth: 200 });
    const result = await call({ headers: authed, query: { q: '괴물' } });
    expect(result.status).toBe(500);
  });
});
