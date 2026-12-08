import { describe, expect, it } from 'vitest';
import { formatStars, isValidScore, scoreToStars, starFills } from './rating';

describe('isValidScore', () => {
  it('1부터 10까지의 정수만 받는다 (반 별 단위)', () => {
    expect(isValidScore(1)).toBe(true);
    expect(isValidScore(10)).toBe(true);
    expect(isValidScore(0)).toBe(false);
    expect(isValidScore(11)).toBe(false);
    expect(isValidScore(4.5)).toBe(false);
    expect(isValidScore(Number.NaN)).toBe(false);
  });
});

describe('scoreToStars', () => {
  it('반 별 단위 점수를 별 개수로 바꾼다', () => {
    expect(scoreToStars(1)).toBe(0.5);
    expect(scoreToStars(7)).toBe(3.5);
    expect(scoreToStars(10)).toBe(5);
  });
});

describe('formatStars', () => {
  it('평균 점수를 별 기준 소수 한 자리로 적는다', () => {
    expect(formatStars(7)).toBe('3.5');
    expect(formatStars(8.666)).toBe('4.3');
    expect(formatStars(10)).toBe('5.0');
  });

  it('리뷰가 없어 평균이 없으면 대시를 돌려준다', () => {
    expect(formatStars(null)).toBe('–');
  });
});

describe('starFills', () => {
  it('별 다섯 칸을 꽉 참·반·빈 칸으로 나눈다', () => {
    expect(starFills(7)).toEqual(['full', 'full', 'full', 'half', 'empty']);
    expect(starFills(10)).toEqual(['full', 'full', 'full', 'full', 'full']);
    expect(starFills(1)).toEqual(['half', 'empty', 'empty', 'empty', 'empty']);
  });

  it('평균처럼 소수인 점수는 가장 가까운 반 별로 반올림한다', () => {
    expect(starFills(8.4)).toEqual(['full', 'full', 'full', 'full', 'empty']);
    expect(starFills(8.6)).toEqual(['full', 'full', 'full', 'full', 'half']);
  });

  it('점수가 없으면 모두 빈 칸이다', () => {
    expect(starFills(null)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty']);
  });
});
