import { DeleteButton } from '~/shared/ui';
import { useDeleteReview } from '../api/mutations';

interface DeleteReviewButtonProps {
  movieId: string;
  reviewId: string;
}

export function DeleteReviewButton({ movieId, reviewId }: DeleteReviewButtonProps) {
  const remove = useDeleteReview(movieId);
  return (
    <DeleteButton
      title="리뷰를 지울까요?"
      description="별점과 한 줄 평이 함께 지워지고 평균 별점에서도 빠집니다."
      onConfirm={() => remove.mutateAsync(reviewId)}
    />
  );
}
