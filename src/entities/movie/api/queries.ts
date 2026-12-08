import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MovieSort, NewMovie } from '../model/types';
import { getMovieSummary, listMovieSummaries, registerMovie } from './movieApi';

export const movieKeys = {
  all: ['movies'] as const,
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
    mutationFn: (movie: NewMovie) => registerMovie(movie),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: movieKeys.all }),
  });
}
