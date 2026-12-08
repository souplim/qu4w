import { describe, expect, it } from 'vitest';
import type { Review } from './types';
import { findMine, scoreDistribution } from './review';

function review(id: string, authorId: string, score: number): Review {
  return { id, movieId: 'm1', authorId, authorNickname: authorId, score, body: '', createdAt: '', updatedAt: null };
}

describe('scoreDistribution', () => {
  it('별 다섯 칸마다 몇 명이 줬는지 센다. 반 별은 올려서 센다', () => {
    const reviews = [review('a', 'u1', 10), review('b', 'u2', 9), review('c', 'u3', 3), review('d', 'u4', 1)];
    // 별 5(9,10) 2명 · 별 2(3) 1명 · 별 1(1) 1명
    expect(scoreDistribution(reviews)).toEqual([
      { stars: 5, count: 2 },
      { stars: 4, count: 0 },
      { stars: 3, count: 0 },
      { stars: 2, count: 1 },
      { stars: 1, count: 1 },
    ]);
  });

  it('리뷰가 없으면 전부 0 이다', () => {
    expect(scoreDistribution([]).every((bucket) => bucket.count === 0)).toBe(true);
  });
});

describe('findMine', () => {
  const reviews = [review('a', 'u1', 10), review('b', 'u2', 9)];

  it('내가 쓴 리뷰를 찾는다', () => {
    expect(findMine(reviews, 'u2')?.id).toBe('b');
  });

  it('로그인하지 않았거나 쓴 적이 없으면 null 이다', () => {
    expect(findMine(reviews, null)).toBeNull();
    expect(findMine(reviews, 'u9')).toBeNull();
  });
});
