import { Link } from 'react-router-dom';
import { formatStars } from '~/shared/lib';
import { Poster, StarRow } from '~/shared/ui';
import { posterUrl } from '../api/rows';
import type { MovieSummary } from '../model/types';
import { MeetingInfo } from './MeetingInfo';

interface MovieCardProps {
  movie: MovieSummary;
  priority?: boolean;
}

export function MovieCard({ movie, priority = false }: MovieCardProps) {
  const average = formatStars(movie.averageScore);
  return (
    // 링크의 ::after 가 카드 전체를 덮어 카드 어디를 눌러도 상세로 간다.
    <article className="relative flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-3 shadow-sm transition-[transform,box-shadow] duration-300 ease-out has-[a:hover]:-translate-y-1 has-[a:hover]:shadow-lift has-[a:focus-visible]:-translate-y-1 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <Link
        to={`/movies/${movie.id}`}
        className="flex flex-col gap-3 outline-none after:absolute after:inset-0 after:rounded-xl"
      >
        <Poster src={posterUrl(movie.posterPath, 'w342')} title={movie.title} width={342} priority={priority} />
        <h3 className="truncate text-lg font-bold">{movie.title}</h3>
      </Link>
      <p className="truncate text-xs text-muted-foreground">
        {movie.releaseYear ?? '연도 미상'}
        {movie.originalTitle !== '' && movie.originalTitle !== movie.title && <> · {movie.originalTitle}</>}
      </p>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <StarRow
          score={movie.averageScore}
          size="sm"
          label={movie.averageScore === null ? '아직 별점 없음' : `평균 별점 ${average}점`}
        />
        <span className="font-extrabold tabular-nums">{average}</span>
        <span className="text-xs text-muted-foreground">
          리뷰 {movie.reviewCount} · 질문 {movie.questionCount}
        </span>
      </p>
      <MeetingInfo meeting={movie.meeting} variant="compact" className="mt-1" />
    </article>
  );
}
