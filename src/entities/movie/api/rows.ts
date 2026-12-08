import type { Meeting } from '../model/meeting';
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
  created_by: string | null;
  meeting_date: string | null;
  /** Postgres time 은 'HH:MM:SS' 로 온다 */
  meeting_time: string | null;
  meeting_place: string;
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
    createdBy: row.created_by,
    meeting: {
      date: row.meeting_date,
      time: row.meeting_time === null ? null : row.meeting_time.slice(0, 5),
      place: row.meeting_place,
    },
    createdAt: row.created_at,
    reviewCount: row.review_count,
    averageScore: row.average_score,
    questionCount: row.question_count,
  };
}

export function toMeetingUpdate(meeting: Meeting) {
  return {
    meeting_date: meeting.date,
    meeting_time: meeting.time,
    meeting_place: meeting.place,
  };
}

export function toMovieInsert(movie: NewMovie, meeting: Meeting) {
  return {
    tmdb_id: movie.tmdbId,
    title: movie.title,
    original_title: movie.originalTitle,
    release_year: movie.releaseYear,
    poster_path: movie.posterPath,
    overview: movie.overview,
    ...toMeetingUpdate(meeting),
  };
}

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export type PosterSize = 'w185' | 'w342' | 'w500';

export function posterUrl(path: string | null, size: PosterSize): string | null {
  return path === null ? null : `${TMDB_IMAGE_BASE}/${size}${path}`;
}
