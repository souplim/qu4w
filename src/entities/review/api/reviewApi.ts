import { useQuery } from '@tanstack/react-query';
import { supabase } from '~/shared/api';
import { isUniqueViolation, unwrap } from '~/shared/lib';
import type { Review, ReviewInput } from '../model/types';
import { REVIEW_SELECT, type ReviewRow, toReview } from './rows';

export const reviewKeys = {
  byMovie: (movieId: string) => ['reviews', movieId] as const,
};

export async function listReviews(movieId: string): Promise<Review[]> {
  const result = await supabase
    .from('reviews')
    .select(REVIEW_SELECT)
    .eq('movie_id', movieId)
    .order('created_at', { ascending: false })
    .returns<ReviewRow[]>();
  return unwrap(result, '리뷰 조회').map(toReview);
}

export async function createReview(movieId: string, input: ReviewInput): Promise<void> {
  const result = await supabase
    .from('reviews')
    .insert({ movie_id: movieId, score: input.score, body: input.body.trim() })
    .select('id')
    .single();
  // 다른 탭에서 먼저 남긴 경우. 한 회원은 한 영화에 리뷰 하나다(reviews_one_per_member).
  if (isUniqueViolation(result.error)) throw new Error('이미 이 영화에 리뷰를 남겼어요. 새로고침 후 고쳐 주세요.');
  unwrap(result, '리뷰 등록');
}

export async function updateReview(id: string, input: ReviewInput): Promise<void> {
  const result = await supabase
    .from('reviews')
    .update({ score: input.score, body: input.body.trim() })
    .eq('id', id)
    .select('id')
    .single();
  unwrap(result, '리뷰 수정');
}

export async function deleteReview(id: string): Promise<void> {
  const result = await supabase.from('reviews').delete().eq('id', id).select('id').single();
  unwrap(result, '리뷰 삭제');
}

export function useReviews(movieId: string) {
  return useQuery({ queryKey: reviewKeys.byMovie(movieId), queryFn: () => listReviews(movieId) });
}
