/**
 * Supabase Auth 오류 코드를 화면 문구로 바꾼다.
 * 코드 목록: https://supabase.com/docs/guides/auth/debugging/error-codes
 */
const MESSAGES: Readonly<Record<string, string>> = {
  invalid_credentials: '이메일 또는 비밀번호가 맞지 않아요.',
  user_already_exists: '이미 가입한 이메일이에요. 로그인해 주세요.',
  email_exists: '이미 가입한 이메일이에요. 로그인해 주세요.',
  email_not_confirmed: '메일함에서 가입 확인 링크를 먼저 눌러 주세요.',
  weak_password: '더 긴 비밀번호를 써 주세요.',
  over_email_send_rate_limit: '메일을 너무 자주 보냈어요. 잠시 후 다시 시도해 주세요.',
  over_request_rate_limit: '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.',
  signup_disabled: '지금은 가입을 받지 않아요.',
};

const FALLBACK = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';

export function authErrorMessage(code: string | undefined): string {
  return (code !== undefined && MESSAGES[code]) || FALLBACK;
}
