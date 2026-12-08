import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Meeting } from '../model/meeting';
import type { MovieSort } from '../model/types';
import { type RegisterInput, deleteMovie, getMovieSummary, listMovieSummaries, registerMovie, updateMeeting } from './movieApi';

export const movieKeys = {
  all: ['movies'] as const,
  lists: ['movies', 'list'] as const,
  list: (sort: MovieSort) => ['movies', 'list', sort] as const,
  detail: (id: string) => ['movies', 'detail', id] as const,
};

export function useMovieSummaries(sort: MovieSort) {
  return useQuery({ queryKey: movieKeys.list(sort), queryFn: () => listMovieSummaries(sort) });
}

export function useMovieSummary(id: string) {
  return useQuery({ queryKey: movieKeys.detail(id), queryFn: () => getMovieSummary(id) });
}

export function useRegisterMovie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterInput) => registerMovie(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: movieKeys.all }),
  });
}

/**
 * 지운 뒤에는 목록만 다시 받는다. 지운 영화의 상세를 다시 받으면 이동하기 전 화면에
 * '찾는 영화가 없어요'가 잠깐 비친다. 상세 캐시는 화면을 떠나면 저절로 정리된다.
 */
export function useDeleteMovie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMovie,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: movieKeys.lists }),
  });
}

/** 모임이 바뀌면 상세와 목록 카드가 함께 바뀐다. */
export function useUpdateMeeting(movieId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (meeting: Meeting) => updateMeeting(movieId, meeting),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: movieKeys.all }),
  });
}
