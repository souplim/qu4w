import { createClient } from '@supabase/supabase-js';
import { env } from '~/shared/config';

/**
 * Supabase Auth 로 세션을 관리하고 그 토큰을 DB 요청에 실어야 하므로
 * postgrest-js 만 따로 쓰지 않고 통합 클라이언트를 쓴다. 세션은 로컬 스토리지에 남는다.
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

/** 지금 로그인한 회원의 액세스 토큰. 우리 서버 함수(api/)를 부를 때 붙인다. */
export async function currentAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
