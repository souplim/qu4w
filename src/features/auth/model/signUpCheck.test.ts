import { describe, expect, it } from 'vitest';
import { signUpCheckError } from './signUpCheck';

describe('signUpCheckError', () => {
  it('가입해도 되면 오류가 없다', () => {
    expect(signUpCheckError('ok')).toBeNull();
  });

  it('초대 코드가 틀렸거나 닉네임이 겹치면 이유를 알려 준다', () => {
    expect(signUpCheckError('invalid_invite')).toBe('초대 코드가 맞지 않아요.');
    expect(signUpCheckError('nickname_taken')).toBe('이미 쓰고 있는 닉네임이에요.');
  });

  it('모르는 응답은 일반 문구로 막는다', () => {
    expect(signUpCheckError('something_else')).toBe('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
    expect(signUpCheckError(null)).toBe('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
  });
});
