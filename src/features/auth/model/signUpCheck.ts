/**
 * DB 함수 check_sign_up 의 응답을 화면 문구로 바꾼다.
 * 가입 전에 미리 물어 이유를 알려 주기 위한 것이다. 실제로 막는 것은 가입 트리거다.
 */
const MESSAGES: Readonly<Record<string, string>> = {
  invalid_invite: '초대 코드가 맞지 않아요.',
  nickname_taken: '이미 쓰고 있는 닉네임이에요.',
};

const FALLBACK = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';

/** 가입해도 되면 null, 아니면 보여 줄 문구. 응답은 외부 데이터이므로 모르는 값은 막는다. */
export function signUpCheckError(status: unknown): string | null {
  if (status === 'ok') return null;
  return (typeof status === 'string' && MESSAGES[status]) || FALLBACK;
}
