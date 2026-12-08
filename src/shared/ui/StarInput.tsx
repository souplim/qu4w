import { type KeyboardEvent, useState } from 'react';
import { SCORE_MAX, SCORE_MIN, STAR_COUNT, scoreToStars } from '~/shared/lib';
import './star.css';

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
    <div className="star-input">
      <div
        className="stars stars--lg star-input__track"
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
            <span key={index} className={`star star--${fill}`}>
              {[half, full].map((score) => (
                <button
                  key={score}
                  type="button"
                  tabIndex={-1}
                  className={`star-input__hit star-input__hit--${score === half ? 'left' : 'right'}`}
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
      <output className="star-input__value" aria-hidden="true">
        {shown === null ? '별을 눌러 주세요' : scoreToStars(shown).toFixed(1)}
      </output>
    </div>
  );
}
