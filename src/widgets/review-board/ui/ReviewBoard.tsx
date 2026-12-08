import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { MovieSummary } from '~/entities/movie';
import { ReviewItem, ScoreSummary, findMine, scoreDistribution, useReviews } from '~/entities/review';
import { useViewer } from '~/entities/viewer';
import { DeleteReviewButton, ReviewForm } from '~/features/write-review';
import { Button, EmptyBlock, ErrorBlock, LoadingBlock } from '~/shared/ui';

interface ReviewBoardProps {
  movie: MovieSummary;
}

/**
 * 영화 한 편의 별점과 리뷰.
 * 내 리뷰는 맨 위에 따로 세운다 — 쓰기 전엔 폼, 쓴 뒤엔 내 리뷰와 수정·삭제.
 */
export function ReviewBoard({ movie }: ReviewBoardProps) {
  const viewer = useViewer();
  const reviewsQuery = useReviews(movie.id);
  const [isEditing, setIsEditing] = useState(false);
  const location = useLocation();

  if (reviewsQuery.isPending) return <LoadingBlock label="리뷰 불러오는 중" />;
  if (reviewsQuery.isError) {
    return <ErrorBlock error={reviewsQuery.error} onRetry={() => void reviewsQuery.refetch()} />;
  }

  const reviews = reviewsQuery.data;
  const mine = findMine(reviews, viewer.status === 'member' ? viewer.id : null);
  const others = reviews.filter((review) => review.id !== mine?.id);

  return (
    <div className="flex flex-col gap-12">
      <ScoreSummary
        averageScore={movie.averageScore}
        reviewCount={movie.reviewCount}
        distribution={scoreDistribution(reviews)}
      />

      <section aria-label="내 리뷰">
        {viewer.status === 'guest' && (
          <p className="rounded-xl bg-muted/60 px-5 py-4 text-muted-foreground [&_a]:font-semibold [&_a]:text-primary [&_a]:underline-offset-4 [&_a:hover]:underline">
            <Link to={`/sign-in?next=${encodeURIComponent(location.pathname)}`}>로그인</Link>하고 별점을
            남겨 보세요.
          </p>
        )}
        {viewer.status === 'member' && mine === null && <ReviewForm movieId={movie.id} />}
        {viewer.status === 'member' && mine !== null && isEditing && (
          <ReviewForm
            movieId={movie.id}
            existing={mine}
            onDone={() => setIsEditing(false)}
            onCancel={() => setIsEditing(false)}
          />
        )}
        {mine !== null && !isEditing && (
          <ReviewItem
            review={mine}
            isMine
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                  수정
                </Button>
                <DeleteReviewButton movieId={movie.id} reviewId={mine.id} />
              </>
            }
          />
        )}
      </section>

      <section aria-labelledby="others-heading">
        <h3 id="others-heading" className="mb-3 text-sm font-semibold">
          {mine === null ? '리뷰' : '다른 회원의 리뷰'} <span className="text-muted-foreground tabular-nums">{others.length}</span>
        </h3>
        {others.length === 0 ? (
          <EmptyBlock>아직 다른 리뷰가 없어요.</EmptyBlock>
        ) : (
          <div className="flex flex-col gap-3">
            {others.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
