/**
 * Supabase 무료 티어는 7일간 요청이 없으면 프로젝트를 일시정지시킨다.
 * 하루 한 번 Supabase 에 요청을 보내 깨어 있게 둔다. 스케줄은 vercel.json 의 crons 에 있다.
 * 테이블은 회원만 읽을 수 있으므로, anon 에게 열어 둔 빈 함수 public.ping() 을 부른다.
 * 응답 내용은 쓰지 않는다. 요청이 갔다는 사실만이 목적이다.
 */
import { type ApiRequest, type ApiResponse, readEnv } from './_lib/http.js';

const PING_PATH = '/rest/v1/rpc/ping';
const TIMEOUT_MS = 10_000;

export default async function handler(request: ApiRequest, response: ApiResponse): Promise<void> {
  // Vercel 은 CRON_SECRET 이 설정돼 있으면 크론 요청에 Bearer 토큰을 붙인다. 있으면 반드시 검사한다.
  const secret = readEnv('CRON_SECRET');
  if (secret !== null && request.headers.authorization !== `Bearer ${secret}`) {
    response.status(401).json({ error: 'unauthorized' });
    return;
  }

  const url = readEnv('VITE_SUPABASE_URL');
  const anonKey = readEnv('VITE_SUPABASE_ANON_KEY');
  if (url === null || anonKey === null) {
    console.error('[ping] VITE_SUPABASE_URL 또는 VITE_SUPABASE_ANON_KEY 가 비어 있습니다.');
    response.status(500).json({ error: 'supabase env missing' });
    return;
  }

  try {
    const result = await fetch(`${url}${PING_PATH}`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!result.ok) {
      console.error(`[ping] Supabase 응답 ${result.status}`);
      response.status(502).json({ error: 'supabase unreachable', status: result.status });
      return;
    }
    response.status(200).json({ ok: true });
  } catch (error) {
    console.error('[ping] Supabase 요청 실패', error instanceof Error ? error.message : 'unknown');
    response.status(502).json({ error: 'supabase request failed' });
  }
}
