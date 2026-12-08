import type { CSSProperties } from 'react';
import { starFills } from '~/shared/lib';
import { Star } from './Star';

const SIZES = { sm: '0.875rem', md: '1rem', lg: '2rem' } as const;

interface StarRowProps {
  /** 반 별 단위 점수(1~10). 평균처럼 소수여도 된다. null 이면 빈 별. */
  score: number | null;
  size?: keyof typeof SIZES;
  /** 스크린 리더가 읽을 문구. 예: '별점 3.5점' */
  label: string;
}

/** 읽기 전용 별 다섯 개. 반 별은 별의 왼쪽 절반만 칠한다. */
export function StarRow({ score, size = 'md', label }: StarRowProps) {
  return (
    <span
      className="inline-flex gap-[calc(var(--star-size)*0.1)] align-middle"
      style={{ '--star-size': SIZES[size] } as CSSProperties}
      role="img"
      aria-label={label}
    >
      {starFills(score).map((fill, index) => (
        <Star key={index} fill={fill} className="size-(--star-size)" />
      ))}
    </span>
  );
}
