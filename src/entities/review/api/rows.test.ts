import { describe, expect, it } from 'vitest';
import { toReview } from './rows';

const row = {
  id: 'r1',
  movie_id: 'm1',
  author_id: 'u1',
  score: 7,
  body: '좋았다',
  created_at: '2026-12-08T00:00:00Z',
  updated_at: '2026-12-08T00:00:00Z',
  author: { nickname: '영화광' },
};

describe('toReview', () => {
  it('작성자 닉네임을 펼쳐서 도메인 모양으로 바꾼다', () => {
    expect(toReview(row)).toEqual({
      id: 'r1',
      movieId: 'm1',
      authorId: 'u1',
      authorNickname: '영화광',
      score: 7,
      body: '좋았다',
      createdAt: '2026-12-08T00:00:00Z',
      updatedAt: null,
    });
  });

  it('작성 뒤 고쳤으면 수정 시각을 남긴다', () => {
    expect(toReview({ ...row, updated_at: '2026-12-09T00:00:00Z' }).updatedAt).toBe('2026-12-09T00:00:00Z');
  });

  it('작성자 프로필을 읽지 못하면 이름을 비워 두지 않는다', () => {
    expect(toReview({ ...row, author: null }).authorNickname).toBe('알 수 없음');
  });
});
