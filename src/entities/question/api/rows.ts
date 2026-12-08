import type { Question } from '../model/types';

export const UNKNOWN_AUTHOR = '알 수 없음';

export interface QuestionRow {
  id: string;
  movie_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
  author: { nickname: string } | null;
}

export const QUESTION_SELECT = 'id, movie_id, author_id, body, created_at, updated_at, author:profiles(nickname)';

export function toQuestion(row: QuestionRow): Question {
  return {
    id: row.id,
    movieId: row.movie_id,
    authorId: row.author_id,
    authorNickname: row.author?.nickname ?? UNKNOWN_AUTHOR,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at === row.created_at ? null : row.updated_at,
  };
}
