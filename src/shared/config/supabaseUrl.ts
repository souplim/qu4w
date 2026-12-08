/**
 * Supabase 프로젝트 주소를 검사한다.
 *
 * 대시보드의 Data API 화면에는 `/rest/v1/` 까지 붙은 주소도 보이는데, 그 값을 넣으면
 * supabase-js 가 경로를 한 번 더 붙여 모든 요청이 PGRST125(Invalid path)로 실패한다.
 * 원인을 찾기 어려운 오류이므로 시작 시점에 막는다.
 */
export function parseSupabaseUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error('VITE_SUPABASE_URL 이 올바른 주소가 아닙니다. 예: https://abcd.supabase.co');
  }
  if (url.pathname !== '/' || url.search !== '' || url.hash !== '') {
    throw new Error(
      `VITE_SUPABASE_URL 에는 프로젝트 주소만 넣어야 합니다. 예: ${url.origin} (지금 값 끝의 ${url.pathname} 를 지우세요)`,
    );
  }
  return url.origin;
}
