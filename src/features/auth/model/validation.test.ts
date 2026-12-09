import { describe, expect, it } from 'vitest';
import { validateSignIn, validateSignUp } from './validation';

const valid = { email: 'me@example.com', password: 'longenough', nickname: '영화광', inviteCode: 'club-2026' };

describe('validateSignUp', () => {
  it('모두 올바르면 오류가 없다', () => {
    expect(validateSignUp(valid)).toEqual({});
  });

  it('이메일 형식을 확인한다', () => {
    expect(validateSignUp({ ...valid, email: 'not-an-email' }).email).toBe('이메일 형식이 아니에요.');
  });

  it('비밀번호는 8자 이상이다', () => {
    expect(validateSignUp({ ...valid, password: 'short' }).password).toBe('비밀번호는 8자 이상이어야 해요.');
  });

  it('닉네임은 2~20자이고 앞뒤 공백은 세지 않는다', () => {
    expect(validateSignUp({ ...valid, nickname: ' 가 ' }).nickname).toBe('닉네임은 2자 이상 적어주세요.');
    expect(validateSignUp({ ...valid, nickname: '가'.repeat(21) }).nickname).toBe('닉네임은 20자까지 적을 수 있어요.');
  });

  it('초대 코드는 비어 있으면 안 된다. 맞는지는 서버가 판단한다', () => {
    expect(validateSignUp({ ...valid, inviteCode: '  ' }).inviteCode).toBe('초대 코드를 적어주세요.');
  });

  it('여러 칸이 틀리면 모두 알려 준다', () => {
    expect(Object.keys(validateSignUp({ email: '', password: '', nickname: '', inviteCode: '' }))).toEqual([
      'email',
      'password',
      'nickname',
      'inviteCode',
    ]);
  });
});

describe('validateSignIn', () => {
  it('이메일과 비밀번호가 비었는지만 본다', () => {
    expect(validateSignIn({ email: 'me@example.com', password: 'x' })).toEqual({});
    expect(validateSignIn({ email: '', password: '' })).toEqual({
      email: '이메일을 적어주세요.',
      password: '비밀번호를 적어주세요.',
    });
  });
});
