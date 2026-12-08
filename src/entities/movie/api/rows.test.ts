import { describe, expect, it } from 'vitest';
import { posterUrl, toMovieInsert, toMovieSummary } from './rows';

const row = {
  id: 'm1',
  tmdb_id: 496243,
  title: '기생충',
  original_title: 'Parasite',
  release_year: 2019,
  poster_path: '/abc.jpg',
  overview: '줄거리',
  created_by: 'u1',
  meeting_date: '2026-12-20',
  meeting_time: '19:30:00',
  meeting_place: '강남 CGV',
  created_at: '2026-12-08T00:00:00Z',
  review_count: 3,
  average_score: 8.333,
  question_count: 2,
};

describe('toMovieSummary', () => {
  it('요약 뷰의 행을 도메인 모양으로 바꾼다', () => {
    expect(toMovieSummary(row)).toEqual({
      id: 'm1',
      tmdbId: 496243,
      title: '기생충',
      originalTitle: 'Parasite',
      releaseYear: 2019,
      posterPath: '/abc.jpg',
      overview: '줄거리',
      createdBy: 'u1',
      meeting: { date: '2026-12-20', time: '19:30', place: '강남 CGV' },
      createdAt: '2026-12-08T00:00:00Z',
      reviewCount: 3,
      averageScore: 8.333,
      questionCount: 2,
    });
  });

  it('리뷰가 없으면 평균은 null 이다', () => {
    expect(toMovieSummary({ ...row, review_count: 0, average_score: null }).averageScore).toBeNull();
  });
});

describe('toMovieSummary 모임 정보', () => {
  it('모임 정보가 없으면 날짜·시간은 null, 장소는 빈 문자열이다', () => {
    const summary = toMovieSummary({ ...row, meeting_date: null, meeting_time: null, meeting_place: '' });
    expect(summary.meeting).toEqual({ date: null, time: null, place: '' });
  });
});

describe('toMovieInsert', () => {
  it('TMDB 정보와 모임 정보를 함께 테이블 컬럼으로 옮긴다', () => {
    const movie = {
      tmdbId: 496243,
      title: '기생충',
      originalTitle: 'Parasite',
      releaseYear: 2019,
      posterPath: '/abc.jpg',
      overview: '줄거리',
    };
    expect(toMovieInsert(movie, { date: '2026-12-20', time: null, place: '홍대' })).toEqual({
      tmdb_id: 496243,
      title: '기생충',
      original_title: 'Parasite',
      release_year: 2019,
      poster_path: '/abc.jpg',
      overview: '줄거리',
      meeting_date: '2026-12-20',
      meeting_time: null,
      meeting_place: '홍대',
    });
  });
});

describe('posterUrl', () => {
  it('TMDB 이미지 호스트와 크기를 붙인다', () => {
    expect(posterUrl('/abc.jpg', 'w342')).toBe('https://image.tmdb.org/t/p/w342/abc.jpg');
  });

  it('포스터가 없으면 null 이다', () => {
    expect(posterUrl(null, 'w342')).toBeNull();
  });
});
