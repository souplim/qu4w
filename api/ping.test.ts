import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import handler from './ping';

const URL_VALUE = 'https://example.supabase.co';
const KEY_VALUE = 'anon-key';

/** 함수가 실제로 읽고 쓰는 만큼만 흉내낸다. */
function createResponse() {
  const sent: { status: number | null; body: unknown } = { status: null, body: null };

  const response = {
    status(code: number) {
      sent.status = code;
      return response;
    },
    setHeader() {
      return response;
    },
    json(body: unknown) {
      sent.body = body;
    },
  };

  return { response, sent };
}

function requestWith(authorization?: string) {
  return { headers: authorization === undefined ? {} : { authorization }, query: {} };
}

function stubSupabaseEnv() {
  vi.stubEnv('VITE_SUPABASE_URL', URL_VALUE);
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', KEY_VALUE);
}

beforeEach(() => {
  // 실패 경로마다 console.error 를 쓰므로 테스트 출력을 더럽히지 않게 가둬둔다.
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubEnv('CRON_SECRET', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('크론 인증', () => {
  test('CRON_SECRET 이 없으면 인증 없이도 통과한다', async () => {
    stubSupabaseEnv();
    const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const { response, sent } = createResponse();

    await handler(requestWith(), response);

    expect(sent.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  test('CRON_SECRET 이 설정됐는데 토큰이 없으면 401 이고 Supabase 를 부르지 않는다', async () => {
    stubSupabaseEnv();
    vi.stubEnv('CRON_SECRET', 'secret');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { response, sent } = createResponse();

    await handler(requestWith(), response);

    expect(sent.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('토큰이 틀리면 401 이다', async () => {
    stubSupabaseEnv();
    vi.stubEnv('CRON_SECRET', 'secret');
    vi.stubGlobal('fetch', vi.fn());
    const { response, sent } = createResponse();

    await handler(requestWith('Bearer wrong'), response);

    expect(sent.status).toBe(401);
  });

  test('토큰이 맞으면 통과한다', async () => {
    stubSupabaseEnv();
    vi.stubEnv('CRON_SECRET', 'secret');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })));
    const { response, sent } = createResponse();

    await handler(requestWith('Bearer secret'), response);

    expect(sent.status).toBe(200);
  });
});

describe('환경변수', () => {
  test('Supabase 주소가 비어 있으면 500 이다', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', KEY_VALUE);
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { response, sent } = createResponse();

    await handler(requestWith(), response);

    expect(sent.status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('anon 키가 비어 있으면 500 이다', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', URL_VALUE);
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    vi.stubGlobal('fetch', vi.fn());
    const { response, sent } = createResponse();

    await handler(requestWith(), response);

    expect(sent.status).toBe(500);
  });
});

describe('Supabase 요청', () => {
  test('movies 를 anon 키로 한 행만 읽는다', async () => {
    stubSupabaseEnv();
    const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const { response } = createResponse();

    await handler(requestWith(), response);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${URL_VALUE}/rest/v1/movies?select=id&limit=1`);
    expect(init.headers).toMatchObject({ apikey: KEY_VALUE });
    // 깨우기 전용이므로 읽기만 해야 한다.
    expect(init.method).toBeUndefined();
  });

  test('Supabase 가 오류를 주면 502 로 알린다', async () => {
    stubSupabaseEnv();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('project is paused', { status: 503 })),
    );
    const { response, sent } = createResponse();

    await handler(requestWith(), response);

    expect(sent.status).toBe(502);
    expect(sent.body).toMatchObject({ status: 503 });
  });

  test('요청 자체가 실패하면 502 로 알린다', async () => {
    stubSupabaseEnv();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')));
    const { response, sent } = createResponse();

    await handler(requestWith(), response);

    expect(sent.status).toBe(502);
  });

  test('실패를 조용히 넘기지 않고 로그를 남긴다', async () => {
    stubSupabaseEnv();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')));
    const { response } = createResponse();

    await handler(requestWith(), response);

    expect(console.error).toHaveBeenCalled();
  });
});
