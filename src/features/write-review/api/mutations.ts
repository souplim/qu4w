import { useMutation, useQueryClient } from '@tanstack/react-query';
import { movieKeys } from '~/entities/movie';
import { type ReviewInput, createReview, deleteReview, reviewKeys, updateReview } from '~/entities/review';

/** 리뷰가 바뀌면 그 영화의 리뷰 목록과 평균 별점(영화 요약)이 함께 바뀐다. */
function useInvalidateReviews(movieId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: reviewKeys.byMovie(movieId) }),
      queryClient.invalidateQueries({ queryKey: movieKeys.all }),
    ]);
}

interface SaveReviewVariables {
  /** 고치는 중이면 기존 리뷰 id, 처음 쓰면 null */
  reviewId: string | null;
  input: ReviewInput;
}

export function useSaveReview(movieId: string) {
  const invalidate = useInvalidateReviews(movieId);
  return useMutation({
    mutationFn: ({ reviewId, input }: SaveReviewVariables) =>
      reviewId === null ? createReview(movieId, input) : updateReview(reviewId, input),
    onSuccess: invalidate,
  });
}

export function useDeleteReview(movieId: string) {
  const invalidate = useInvalidateReviews(movieId);
  return useMutation({ mutationFn: deleteReview, onSuccess: invalidate });
}
