import { formatStars } from '~/shared/lib';
import { StarRow } from '~/shared/ui';
import type { ScoreBucket } from '../model/types';
import './score-summary.css';

interface ScoreSummaryProps {
  averageScore: number | null;
  reviewCount: number;
  distribution: ScoreBucket[];
}

/** 평균 별점을 크게, 그 옆에 별 다섯 칸의 분포 막대. */
export function ScoreSummary({ averageScore, reviewCount, distribution }: ScoreSummaryProps) {
  const average = formatStars(averageScore);
  const max = Math.max(1, ...distribution.map((bucket) => bucket.count));
  return (
    <section className="score-summary" aria-label="별점 요약">
      <div className="score-summary__headline">
        <p className="score-summary__average">{average}</p>
        <StarRow
          score={averageScore}
          label={averageScore === null ? '아직 별점 없음' : `평균 별점 ${average}점`}
        />
        <p className="score-summary__count">{reviewCount === 0 ? '첫 별점을 남겨 주세요' : `${reviewCount}명의 별점`}</p>
      </div>
      <dl className="score-summary__bars">
        {distribution.map((bucket) => (
          <div key={bucket.stars} className="score-summary__bar-row">
            <dt>{bucket.stars}점</dt>
            <dd>
              <span className="score-summary__track">
                <span className="score-summary__fill" style={{ transform: `scaleX(${bucket.count / max})` }} />
              </span>
              <span className="score-summary__bar-count">{bucket.count}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
