import type { Review } from '../model/types';

export const UNKNOWN_AUTHOR = '알 수 없음';

/** reviews 한 행 + 작성자 프로필 임베드. REVIEW_SELECT 와 같은 모양이어야 한다. */
export interface ReviewRow {
  id: string;
  movie_id: string;
  author_id: string;
  score: number;
  body: string;
  created_at: string;
  updated_at: string;
  author: { nickname: string } | null;
}

export const REVIEW_SELECT = 'id, movie_id, author_id, score, body, created_at, updated_at, author:profiles(nickname)';

export function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    movieId: row.movie_id,
    authorId: row.author_id,
    authorNickname: row.author?.nickname ?? UNKNOWN_AUTHOR,
    score: row.score,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at === row.created_at ? null : row.updated_at,
  };
}
