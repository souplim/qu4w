import { useQuery } from '@tanstack/react-query';
import type { NewMovie } from '~/entities/movie';
import { currentAccessToken } from '~/shared/api';

/** 우리 서버 함수(api/tmdb-search.ts)를 부른다. TMDB 토큰은 서버에만 있다. */
export async function searchTmdb(query: string): Promise<NewMovie[]> {
  const token = await currentAccessToken();
  if (token === null) throw new Error('로그인한 회원만 영화를 검색할 수 있어요.');

  const response = await fetch(`/api/tmdb-search?q=${encodeURIComponent(query)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');
  if (!response.ok) {
    console.error(`[tmdb-search] ${response.status}`);
    throw new Error('영화 검색에 실패했어요. 잠시 후 다시 시도해 주세요.');
  }

  const body: unknown = await response.json();
  if (typeof body !== 'object' || body === null || !('results' in body) || !Array.isArray(body.results)) {
    throw new Error('검색 결과를 읽지 못했어요.');
  }
  // 서버가 모양을 맞춰 보낸다(api/_lib/tmdb.ts). 여기서는 배열인지까지만 확인한다.
  return body.results as NewMovie[];
}

export function useTmdbSearch(query: string) {
  return useQuery({
    queryKey: ['tmdb-search', query],
    queryFn: () => searchTmdb(query),
    enabled: query !== '',
    staleTime: 5 * 60_000,
    retry: false,
  });
}
