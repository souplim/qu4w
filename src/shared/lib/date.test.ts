import { describe, expect, it } from 'vitest';
import { formatDate } from './date';

describe('formatDate', () => {
  it('한국 시간 기준 날짜로 적는다', () => {
    // UTC 12월 7일 16시 = KST 12월 8일 01시
    expect(formatDate('2026-12-07T16:00:00Z')).toBe('2026. 12. 8.');
  });

  it('해석할 수 없는 값이면 빈 문자열을 돌려준다', () => {
    expect(formatDate('not-a-date')).toBe('');
  });
});
