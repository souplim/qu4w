import { formatStars } from '~/shared/lib';
import { Card, CardContent, StarRow } from '~/shared/ui';
import type { ScoreBucket } from '../model/types';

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
    <Card aria-label="별점 요약" role="region">
      <CardContent className="grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-10">
        <div className="flex flex-col items-start gap-1">
          <p className="text-score font-bold tracking-tight text-rating tabular-nums">{average}</p>
          <StarRow score={averageScore} label={averageScore === null ? '아직 별점 없음' : `평균 별점 ${average}점`} />
          <p className="text-sm text-muted-foreground">
            {reviewCount === 0 ? '첫 별점을 남겨 주세요' : `${reviewCount}명의 별점`}
          </p>
        </div>
        <dl className="flex max-w-sm flex-col gap-1.5">
          {distribution.map((bucket) => (
            <div key={bucket.stars} className="grid grid-cols-[2.5rem_1fr] items-center text-xs">
              <dt className="text-muted-foreground">{bucket.stars}점</dt>
              <dd className="flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                    style={{ transform: `scaleX(${bucket.count / max})` }}
                  />
                </span>
                <span className="min-w-[2ch] text-right text-muted-foreground tabular-nums">{bucket.count}</span>
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
