import { describe, expect, it } from 'vitest';
import { authErrorMessage } from './authError';

describe('authErrorMessage', () => {
  it('자주 만나는 Supabase Auth 오류 코드를 한국어로 바꾼다', () => {
    expect(authErrorMessage('invalid_credentials')).toBe('이메일 또는 비밀번호가 맞지 않아요.');
    expect(authErrorMessage('user_already_exists')).toBe('이미 가입한 이메일이에요. 로그인해 주세요.');
    expect(authErrorMessage('email_not_confirmed')).toBe('메일함에서 가입 확인 링크를 먼저 눌러 주세요.');
  });

  it('모르는 코드나 코드가 없으면 일반 문구를 쓴다. 영어 원문은 보여 주지 않는다', () => {
    expect(authErrorMessage('something_new')).toBe('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
    expect(authErrorMessage(undefined)).toBe('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
  });
});
