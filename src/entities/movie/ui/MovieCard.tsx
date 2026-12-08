import { Link } from 'react-router-dom';
import { formatStars } from '~/shared/lib';
import { Poster, StarRow } from '~/shared/ui';
import { posterUrl } from '../api/rows';
import type { MovieSummary } from '../model/types';
import './movie-card.css';

interface MovieCardProps {
  movie: MovieSummary;
  priority?: boolean;
}

export function MovieCard({ movie, priority = false }: MovieCardProps) {
  const average = formatStars(movie.averageScore);
  return (
    <article className="movie-card">
      <Link to={`/movies/${movie.id}`} className="movie-card__link">
        <div className="movie-card__poster">
          <Poster src={posterUrl(movie.posterPath, 'w342')} title={movie.title} width={342} priority={priority} />
        </div>
        <h3 className="movie-card__title">{movie.title}</h3>
      </Link>
      <p className="movie-card__meta">
        {movie.releaseYear ?? '연도 미상'}
        {movie.originalTitle !== '' && movie.originalTitle !== movie.title && <> · {movie.originalTitle}</>}
      </p>
      <p className="movie-card__score">
        <StarRow
          score={movie.averageScore}
          size="sm"
          label={movie.averageScore === null ? '아직 별점 없음' : `평균 별점 ${average}점`}
        />
        <span className="movie-card__average">{average}</span>
        <span className="movie-card__counts">
          리뷰 {movie.reviewCount} · 질문 {movie.questionCount}
        </span>
      </p>
    </article>
  );
}
