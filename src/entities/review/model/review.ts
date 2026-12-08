import { STAR_COUNT, type LengthRule } from '~/shared/lib';
import type { Review, ScoreBucket } from './types';

/** 리뷰 본문은 비워도 된다. 별점만 남기는 것도 리뷰다. 한도는 schema.sql 의 check 와 같다. */
export const REVIEW_BODY_RULE: LengthRule = { label: '리뷰', min: 0, max: 2000 };

/** 별 다섯 칸마다 몇 명이 줬는지. 반 별은 올려서 센다(3.5 → 별 4). 높은 별부터. */
export function scoreDistribution(reviews: readonly Review[]): ScoreBucket[] {
  return Array.from({ length: STAR_COUNT }, (_, index) => {
    const stars = STAR_COUNT - index;
    const count = reviews.filter((review) => Math.ceil(review.score / 2) === stars).length;
    return { stars, count };
  });
}

export function findMine(reviews: readonly Review[], userId: string | null): Review | null {
  if (userId === null) return null;
  return reviews.find((review) => review.authorId === userId) ?? null;
}
