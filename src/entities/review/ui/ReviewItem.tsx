import type { ReactNode } from 'react';
import { formatDate, scoreToStars } from '~/shared/lib';
import { cn } from '~/shared/lib/cn';
import { Badge, StarRow } from '~/shared/ui';
import type { Review } from '../model/types';

interface ReviewItemProps {
  review: Review;
  isMine?: boolean;
  /** 본인 리뷰에 붙는 수정·삭제 버튼 자리 */
  actions?: ReactNode;
}

export function ReviewItem({ review, isMine = false, actions }: ReviewItemProps) {
  // 수정된 적 있으면 수정일, 아니면 등록일 — 마지막으로 손댄 날짜 하나만 보여준다
  const lastDate = review.updatedAt ?? review.createdAt;
  return (
    <article
      className={cn(
        'flex flex-col gap-2 rounded-xl border bg-card px-5 py-4 shadow-sm',
        isMine && 'border-primary/40 shadow-[0_0_0_4px] shadow-primary/10',
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <StarRow score={review.score} size="sm" label={`별점 ${scoreToStars(review.score)}점`} />
        <span className="text-sm font-semibold">{review.authorNickname}</span>
        {isMine && <Badge>내 리뷰</Badge>}
        <span className="ml-auto text-xs text-muted-foreground">
          <time dateTime={lastDate}>{formatDate(lastDate)}{review.updatedAt !== null && <span className="text-muted-foreground/60"> 수정됨</span>}</time>
        </span>
      </header>
      {review.body !== '' && <p className="wrap-anywhere whitespace-pre-wrap">{review.body}</p>}
      {actions !== undefined && <div className="flex justify-end gap-1">{actions}</div>}
    </article>
  );
}
