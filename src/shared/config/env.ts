/**
 * 환경변수는 앱이 뜨는 시점에 한 번 검증한다.
 * 값이 빠진 채로 화면을 그리기 시작하면 원인을 찾기 어려운 곳에서 터진다.
 *
 * TMDB 토큰은 여기 없다. 서버 함수(api/tmdb-search.ts)만 읽는다.
 */

import { parseSupabaseUrl } from './supabaseUrl';

interface Env {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

function required(name: string, value: string | undefined): string {
  if (value === undefined || value.trim() === '') {
    throw new Error(`환경변수 ${name} 가 비어 있습니다. .env.example 을 참고해 채워주세요.`);
  }
  return value;
}

export const env: Env = {
  supabaseUrl: parseSupabaseUrl(required('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL)),
  supabaseAnonKey: required('VITE_SUPABASE_ANON_KEY', import.meta.env.VITE_SUPABASE_ANON_KEY),
};
