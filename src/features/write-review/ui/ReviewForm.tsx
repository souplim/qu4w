import { type FormEvent, useState } from 'react';
import { REVIEW_BODY_RULE, type Review } from '~/entities/review';
import { countChars, validateLength } from '~/shared/lib';
import { Button, StarInput, TextAreaField } from '~/shared/ui';
import { useSaveReview } from '../api/mutations';
import './review-form.css';

interface ReviewFormProps {
  movieId: string;
  /** 고치는 중이면 기존 리뷰 */
  existing?: Review;
  onDone?: () => void;
  onCancel?: () => void;
}

export function ReviewForm({ movieId, existing, onDone, onCancel }: ReviewFormProps) {
  const [score, setScore] = useState<number | null>(existing?.score ?? null);
  const [body, setBody] = useState(existing?.body ?? '');
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [bodyError, setBodyError] = useState<string | null>(null);
  const save = useSaveReview(movieId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextScoreError = score === null ? '별점을 골라 주세요.' : null;
    const nextBodyError = validateLength(body, REVIEW_BODY_RULE);
    setScoreError(nextScoreError);
    setBodyError(nextBodyError);
    if (score === null || nextBodyError !== null) return;

    save.mutate(
      { reviewId: existing?.id ?? null, input: { score, body } },
      {
        onSuccess: () => {
          if (existing === undefined) {
            setScore(null);
            setBody('');
          }
          onDone?.();
        },
      },
    );
  }

  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="review-form__score">
        <legend className="review-form__legend">{existing === undefined ? '이 영화, 몇 점인가요?' : '별점 고치기'}</legend>
        <StarInput
          value={score}
          disabled={save.isPending}
          onChange={(next) => {
            setScore(next);
            setScoreError(null);
          }}
        />
        {scoreError !== null && (
          <span className="review-form__error" role="alert">
            {scoreError}
          </span>
        )}
      </fieldset>
      <TextAreaField
        label="한 줄 평"
        hint={`선택 · ${countChars(body)}/${REVIEW_BODY_RULE.max}자`}
        placeholder="어떤 장면이 남았나요? 결말을 말할 땐 스포일러라고 먼저 적어 주세요."
        value={body}
        error={bodyError}
        disabled={save.isPending}
        onChange={(event) => setBody(event.target.value)}
      />
      {save.isError && (
        <p className="review-form__error" role="alert">
          {save.error.message}
        </p>
      )}
      <div className="review-form__actions">
        {onCancel !== undefined && (
          <Button variant="ghost" onClick={onCancel} disabled={save.isPending}>
            취소
          </Button>
        )}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? '저장하는 중' : existing === undefined ? '리뷰 남기기' : '고친 내용 저장'}
        </Button>
      </div>
    </form>
  );
}
