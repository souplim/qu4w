import { describe, expect, it } from 'vitest';
import { validateLength } from './text';

describe('validateLength', () => {
  const rule = { label: '질문', min: 2, max: 10 };

  it('범위 안이면 null 을 돌려준다', () => {
    expect(validateLength('좋은 질문', rule)).toBeNull();
  });

  it('앞뒤 공백은 길이에 세지 않는다', () => {
    expect(validateLength('  가  ', rule)).toBe('질문은 2자 이상 적어주세요.');
  });

  it('비어 있으면 무엇을 적어야 하는지 말한다', () => {
    expect(validateLength('   ', rule)).toBe('질문을 적어주세요.');
  });

  it('최소 길이가 0 이면 빈 값을 허용한다', () => {
    expect(validateLength('', { label: '리뷰', min: 0, max: 10 })).toBeNull();
  });

  it('너무 길면 최대 길이를 알려준다', () => {
    expect(validateLength('가'.repeat(11), rule)).toBe('질문은 10자까지 적을 수 있어요.');
  });

  it('이모지 같은 서로게이트 쌍도 한 글자로 센다', () => {
    expect(validateLength('🎬'.repeat(10), rule)).toBeNull();
  });
});
