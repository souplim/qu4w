import type { ReactNode } from 'react';
import { formatDate, scoreToStars } from '~/shared/lib';
import { StarRow } from '~/shared/ui';
import type { Review } from '../model/types';
import './review-item.css';

interface ReviewItemProps {
  review: Review;
  isMine?: boolean;
  /** 본인 리뷰에 붙는 수정·삭제 버튼 자리 */
  actions?: ReactNode;
}

export function ReviewItem({ review, isMine = false, actions }: ReviewItemProps) {
  return (
    <article className={`review-item${isMine ? ' review-item--mine' : ''}`}>
      <header className="review-item__head">
        <StarRow score={review.score} size="sm" label={`별점 ${scoreToStars(review.score)}점`} />
        <span className="review-item__author">{review.authorNickname}</span>
        {isMine && <span className="review-item__badge">내 리뷰</span>}
        <time className="review-item__date" dateTime={review.createdAt}>
          {formatDate(review.createdAt)}
          {review.isEdited && ' · 수정됨'}
        </time>
      </header>
      {review.body !== '' && <p className="review-item__body">{review.body}</p>}
      {actions !== undefined && <div className="review-item__actions">{actions}</div>}
    </article>
  );
}
