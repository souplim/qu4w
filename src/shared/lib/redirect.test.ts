import { describe, expect, it } from 'vitest';
import { safeNextPath, signInPath } from './redirect';

describe('safeNextPath', () => {
  it('사이트 안 경로는 그대로 돌려준다', () => {
    expect(safeNextPath('/movies/abc?tab=questions')).toBe('/movies/abc?tab=questions');
  });

  it('외부로 나가는 주소는 홈으로 바꾼다', () => {
    expect(safeNextPath('https://evil.example')).toBe('/');
    expect(safeNextPath('//evil.example')).toBe('/');
    expect(safeNextPath('/\\evil.example')).toBe('/');
  });

  it('없거나 로그인·가입 화면이면 홈이다', () => {
    expect(safeNextPath(null)).toBe('/');
    expect(safeNextPath('/sign-in')).toBe('/');
    expect(safeNextPath('/sign-up?next=/x')).toBe('/');
  });
});

describe('signInPath', () => {
  it('보던 경로를 ?next= 로 실어 로그인 화면으로 보낸다', () => {
    expect(signInPath('/movies/abc?tab=questions')).toBe('/sign-in?next=%2Fmovies%2Fabc%3Ftab%3Dquestions');
  });

  it('홈에서 왔으면 next 를 붙이지 않는다', () => {
    expect(signInPath('/')).toBe('/sign-in');
  });
});
