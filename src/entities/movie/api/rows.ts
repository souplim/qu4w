import type { MovieSummary, NewMovie } from '../model/types';

/** movie_summaries 뷰의 한 행. supabase/schema.sql 과 같은 모양이어야 한다. */
export interface MovieSummaryRow {
  id: string;
  tmdb_id: number;
  title: string;
  original_title: string;
  release_year: number | null;
  poster_path: string | null;
  overview: string;
  created_at: string;
  review_count: number;
  average_score: number | null;
  question_count: number;
}

export function toMovieSummary(row: MovieSummaryRow): MovieSummary {
  return {
    id: row.id,
    tmdbId: row.tmdb_id,
    title: row.title,
    originalTitle: row.original_title,
    releaseYear: row.release_year,
    posterPath: row.poster_path,
    overview: row.overview,
    createdAt: row.created_at,
    reviewCount: row.review_count,
    averageScore: row.average_score,
    questionCount: row.question_count,
  };
}

export function toMovieInsert(movie: NewMovie) {
  return {
    tmdb_id: movie.tmdbId,
    title: movie.title,
    original_title: movie.originalTitle,
    release_year: movie.releaseYear,
    poster_path: movie.posterPath,
    overview: movie.overview,
  };
}

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export type PosterSize = 'w185' | 'w342' | 'w500';

export function posterUrl(path: string | null, size: PosterSize): string | null {
  return path === null ? null : `${TMDB_IMAGE_BASE}/${size}${path}`;
}
