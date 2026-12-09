const HOME = '/';
const SIGN_IN = '/sign-in';
const AUTH_PAGES = [SIGN_IN, '/sign-up'];

/**
 * 로그인 뒤 돌아갈 경로(?next=)를 사이트 안으로만 제한한다.
 * '//host' 나 '/\host' 는 브라우저가 외부 주소로 해석하므로 막는다.
 */
export function safeNextPath(raw: string | null): string {
  if (raw === null || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return HOME;
  if (AUTH_PAGES.some((page) => raw === page || raw.startsWith(`${page}?`))) return HOME;
  return raw;
}

/** 보던 곳을 ?next= 로 실어 로그인 화면 주소를 만든다. 홈이면 돌아올 곳이 기본값이라 붙이지 않는다. */
export function signInPath(currentPath: string): string {
  if (currentPath === HOME) return SIGN_IN;
  return `${SIGN_IN}?next=${encodeURIComponent(currentPath)}`;
}
