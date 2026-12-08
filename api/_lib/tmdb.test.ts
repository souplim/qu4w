import { describe, expect, it } from 'vitest';
import { parseSearchQuery, toSearchResults } from './tmdb';

describe('parseSearchQuery', () => {
  it('앞뒤 공백을 걷어낸 검색어를 돌려준다', () => {
    expect(parseSearchQuery('  기생충 ')).toBe('기생충');
  });

  it('비었거나 문자열이 아니면 null 이다', () => {
    expect(parseSearchQuery('   ')).toBeNull();
    expect(parseSearchQuery(undefined)).toBeNull();
    expect(parseSearchQuery(['a', 'b'])).toBeNull();
  });

  it('100자를 넘으면 null 이다', () => {
    expect(parseSearchQuery('가'.repeat(101))).toBeNull();
    expect(parseSearchQuery('가'.repeat(100))).toBe('가'.repeat(100));
  });
});

describe('toSearchResults', () => {
  const raw = {
    id: 496243,
    title: '기생충',
    original_title: '기생충',
    release_date: '2019-05-30',
    poster_path: '/mSi0gskYpmf1FbXngM37s2HppXh.jpg',
    overview: '전원 백수로 살 길 막막하지만…',
  };

  it('TMDB 검색 결과를 앱이 쓰는 모양으로 바꾼다', () => {
    expect(toSearchResults({ results: [raw] })).toEqual([
      {
        tmdbId: 496243,
        title: '기생충',
        originalTitle: '기생충',
        releaseYear: 2019,
        posterPath: '/mSi0gskYpmf1FbXngM37s2HppXh.jpg',
        overview: '전원 백수로 살 길 막막하지만…',
      },
    ]);
  });

  it('개봉일·포스터가 없으면 null 로 둔다', () => {
    const [movie] = toSearchResults({
      results: [{ ...raw, release_date: '', poster_path: null }],
    });
    expect(movie?.releaseYear).toBeNull();
    expect(movie?.posterPath).toBeNull();
  });

  it('경로 형식이 아닌 poster_path 는 버린다', () => {
    const [movie] = toSearchResults({
      results: [{ ...raw, poster_path: 'https://evil.example/x.jpg' }],
    });
    expect(movie?.posterPath).toBeNull();
  });

  it('id 나 제목이 없는 항목은 건너뛴다', () => {
    expect(
      toSearchResults({ results: [{ ...raw, id: 'x' }, { ...raw, title: '' }, raw] }),
    ).toHaveLength(1);
  });

  it('결과는 최대 10개까지만 돌려준다', () => {
    const many = Array.from({ length: 15 }, (_, i) => ({ ...raw, id: i + 1 }));
    expect(toSearchResults({ results: many })).toHaveLength(10);
  });

  it('모양이 다른 응답이면 빈 배열이다', () => {
    expect(toSearchResults(null)).toEqual([]);
    expect(toSearchResults({ results: 'nope' })).toEqual([]);
  });
});
