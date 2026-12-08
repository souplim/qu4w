import { starFills } from '~/shared/lib';
import './star.css';

interface StarRowProps {
  /** 반 별 단위 점수(1~10). 평균처럼 소수여도 된다. null 이면 빈 별. */
  score: number | null;
  size?: 'sm' | 'md' | 'lg';
  /** 스크린 리더가 읽을 문구. 예: '별점 3.5점' */
  label: string;
}

/** 읽기 전용 별 다섯 개. 반 별은 별의 왼쪽 절반만 칠한다. */
export function StarRow({ score, size = 'md', label }: StarRowProps) {
  return (
    <span className={`stars stars--${size}`} role="img" aria-label={label}>
      {starFills(score).map((fill, index) => (
        <span key={index} className={`star star--${fill}`} aria-hidden="true" />
      ))}
    </span>
  );
}
