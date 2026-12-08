import { Link, useParams, useSearchParams } from 'react-router-dom';
import { type MovieSummary, posterUrl, useMovieSummary } from '~/entities/movie';
import { EmptyBlock, ErrorBlock, LoadingBlock, Poster } from '~/shared/ui';
import { QuestionBoard } from '~/widgets/question-board';
import { ReviewBoard } from '~/widgets/review-board';
import './movie-page.css';

type Tab = 'reviews' | 'questions';

export function MoviePage() {
  const { id = '' } = useParams();
  const movieQuery = useMovieSummary(id);

  if (movieQuery.isPending) {
    return (
      <main className="app-main">
        <LoadingBlock label="영화 불러오는 중" />
      </main>
    );
  }
  if (movieQuery.isError) {
    return (
      <main className="app-main">
        <ErrorBlock error={movieQuery.error} onRetry={() => void movieQuery.refetch()} />
      </main>
    );
  }
  if (movieQuery.data === null) {
    return (
      <main className="app-main">
        <EmptyBlock>
          찾는 영화가 없어요. <Link to="/">목록으로 돌아가기</Link>
        </EmptyBlock>
      </main>
    );
  }
  return <MovieDetail movie={movieQuery.data} />;
}

function MovieDetail({ movie }: { movie: MovieSummary }) {
  const [params] = useSearchParams();
  // 탭은 공유할 수 있도록 주소(?tab=)에 둔다. 질문 탭 링크를 그대로 단톡방에 붙일 수 있다.
  const tab: Tab = params.get('tab') === 'questions' ? 'questions' : 'reviews';
  const showOriginal = movie.originalTitle !== '' && movie.originalTitle !== movie.title;

  return (
    <main className="app-main movie-page">
      <article className="movie-page__hero" aria-labelledby="movie-title">
        <div className="movie-page__poster">
          <Poster src={posterUrl(movie.posterPath, 'w500')} title={movie.title} width={500} priority />
        </div>
        <div className="movie-page__info">
          <p className="movie-page__eyebrow">{movie.releaseYear ?? '연도 미상'}</p>
          <h1 id="movie-title" className="movie-page__title">
            {movie.title}
          </h1>
          {showOriginal && <p className="movie-page__original">{movie.originalTitle}</p>}
          {movie.overview !== '' && <p className="movie-page__overview">{movie.overview}</p>}
          <p className="movie-page__credit">
            영화 정보 제공{' '}
            <a href={`https://www.themoviedb.org/movie/${movie.tmdbId}`} target="_blank" rel="noreferrer">
              TMDB
            </a>
          </p>
        </div>
      </article>

      <nav className="movie-page__tabs" aria-label="영화 이야기">
        <Link to="?" replace className="movie-page__tab" aria-current={tab === 'reviews' ? 'page' : undefined}>
          별점·리뷰 <span>{movie.reviewCount}</span>
        </Link>
        <Link
          to="?tab=questions"
          replace
          className="movie-page__tab"
          aria-current={tab === 'questions' ? 'page' : undefined}
        >
          질문 <span>{movie.questionCount}</span>
        </Link>
      </nav>

      <section className="movie-page__panel">
        {tab === 'reviews' ? <ReviewBoard movie={movie} /> : <QuestionBoard movieId={movie.id} />}
      </section>
    </main>
  );
}
