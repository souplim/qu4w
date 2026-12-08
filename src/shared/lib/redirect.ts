const HOME = '/';
const AUTH_PAGES = ['/sign-in', '/sign-up'];

/**
 * 로그인 뒤 돌아갈 경로(?next=)를 사이트 안으로만 제한한다.
 * '//host' 나 '/\host' 는 브라우저가 외부 주소로 해석하므로 막는다.
 */
export function safeNextPath(raw: string | null): string {
  if (raw === null || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return HOME;
  if (AUTH_PAGES.some((page) => raw === page || raw.startsWith(`${page}?`))) return HOME;
  return raw;
}
