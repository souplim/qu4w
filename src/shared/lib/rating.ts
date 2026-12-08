/**
 * 별점은 반 별 단위의 정수(1~10)로 저장한다. 별 3.5개 = 7.
 * 소수를 DB 에 두지 않아 같은 별점이 반올림 차이로 갈리는 일이 없다.
 */

export const SCORE_MIN = 1;
export const SCORE_MAX = 10;
export const STAR_COUNT = 5;

export type StarFill = 'full' | 'half' | 'empty';

export function isValidScore(score: number): boolean {
  return Number.isInteger(score) && score >= SCORE_MIN && score <= SCORE_MAX;
}

export function scoreToStars(score: number): number {
  return score / 2;
}

/** 평균 점수(반 별 단위)를 별 기준 소수 한 자리로 적는다. 평균이 없으면 대시. */
export function formatStars(score: number | null): string {
  if (score === null) return '–';
  return scoreToStars(score).toFixed(1);
}

/** 별 다섯 칸의 채움. 평균처럼 소수인 점수는 가장 가까운 반 별로 반올림한다. */
export function starFills(score: number | null): StarFill[] {
  const halves = score === null ? 0 : Math.round(score);
  return Array.from({ length: STAR_COUNT }, (_, index): StarFill => {
    const remaining = halves - index * 2;
    if (remaining >= 2) return 'full';
    if (remaining === 1) return 'half';
    return 'empty';
  });
}
