import { type CSSProperties, type KeyboardEvent, useState } from 'react';
import { SCORE_MAX, SCORE_MIN, STAR_COUNT, scoreToStars } from '~/shared/lib';
import { cn } from '~/shared/lib/cn';
import { Star } from './Star';

interface StarInputProps {
  /** 반 별 단위 점수(1~10). 아직 고르지 않았으면 null */
  value: number | null;
  onChange: (score: number) => void;
  disabled?: boolean;
}

/**
 * 별점 입력. 별 하나를 좌우 반쪽으로 나눠 반 별까지 고른다.
 *
 * 키보드로는 슬라이더처럼 동작한다 — 좌우 화살표가 반 별씩 움직인다.
 * 마우스를 올리면 고를 점수를 미리 보여 준다.
 */
export function StarInput({ value, onChange, disabled = false }: StarInputProps) {
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? value;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = value ?? 0;
    const next: Record<string, number> = {
      ArrowRight: Math.min(current + 1, SCORE_MAX),
      ArrowUp: Math.min(current + 1, SCORE_MAX),
      ArrowLeft: Math.max(current - 1, SCORE_MIN),
      ArrowDown: Math.max(current - 1, SCORE_MIN),
      Home: SCORE_MIN,
      End: SCORE_MAX,
    };
    const score = next[event.key];
    if (score === undefined) return;
    event.preventDefault();
    onChange(score);
  }

  return (
    <div className="flex items-center gap-4">
      <div
        className={cn(
          'inline-flex gap-1 rounded-md p-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
          disabled && 'opacity-50',
        )}
        style={{ '--star-size': '2rem' } as CSSProperties}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label="별점"
        aria-valuemin={SCORE_MIN}
        aria-valuemax={SCORE_MAX}
        aria-valuenow={value ?? undefined}
        aria-valuetext={value === null ? '고르지 않음' : `별 ${scoreToStars(value)}개`}
        aria-disabled={disabled}
        onKeyDown={disabled ? undefined : handleKeyDown}
        onMouseLeave={() => setPreview(null)}
      >
        {Array.from({ length: STAR_COUNT }, (_, index) => {
          const half = index * 2 + 1;
          const full = index * 2 + 2;
          const fill = shown === null || shown < half ? 'empty' : shown >= full ? 'full' : 'half';
          return (
            <span
              key={index}
              className="relative size-(--star-size) transition-transform duration-150 ease-out hover:scale-110"
            >
              <Star fill={fill} className="size-full" />
              {[half, full].map((score) => (
                <button
                  key={score}
                  type="button"
                  tabIndex={-1}
                  className={cn(
                    'absolute inset-y-0 w-1/2 cursor-pointer disabled:cursor-not-allowed',
                    score === half ? 'left-0' : 'right-0',
                  )}
                  disabled={disabled}
                  aria-hidden="true"
                  onMouseEnter={() => setPreview(score)}
                  onClick={() => onChange(score)}
                />
              ))}
            </span>
          );
        })}
      </div>
      <output className="min-w-[3ch] text-sm text-muted-foreground tabular-nums" aria-hidden="true">
        {shown === null ? '별을 눌러 주세요' : scoreToStars(shown).toFixed(1)}
      </output>
    </div>
  );
}
