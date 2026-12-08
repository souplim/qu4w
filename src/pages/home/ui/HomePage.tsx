import { Link, useSearchParams } from 'react-router-dom';
import { MovieCard, type MovieSort, useMovieSummaries } from '~/entities/movie';
import { useViewer } from '~/entities/viewer';
import { SITE_TAGLINE } from '~/shared/config';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '~/shared/ui';
import './home-page.css';

const SORTS: ReadonlyArray<{ value: MovieSort; label: string }> = [
  { value: 'recent', label: '최근 등록' },
  { value: 'rating', label: '별점 높은' },
];

/** 정렬은 공유할 수 있도록 주소(?sort=)에 둔다. */
function parseSort(raw: string | null): MovieSort {
  return raw === 'rating' ? 'rating' : 'recent';
}

// 첫 줄 포스터만 즉시 받는다. 나머지는 스크롤할 때 받는다.
const EAGER_POSTERS = 4;

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const sort = parseSort(params.get('sort'));
  const moviesQuery = useMovieSummaries(sort);
  const viewer = useViewer();

  return (
    <main className="app-main home">
      <header className="home__hero">
        <p className="home__eyebrow">
          상영 목록{moviesQuery.isSuccess && <> · {moviesQuery.data.length}편</>}
        </p>
        <h1 className="home__title">{SITE_TAGLINE}</h1>
        {viewer.status === 'member' && (
          <Link to="/movies/new" className="btn btn--primary btn--lg home__cta">
            영화 등록하기
          </Link>
        )}
      </header>

      <div className="home__toolbar" role="group" aria-label="정렬">
        {SORTS.map((option) => (
          <button
            key={option.value}
            type="button"
            className="home__sort"
            aria-pressed={sort === option.value}
            onClick={() => setParams(option.value === 'recent' ? {} : { sort: option.value }, { replace: true })}
          >
            {option.label}
          </button>
        ))}
      </div>

      {moviesQuery.isPending ? (
        <LoadingBlock label="영화 불러오는 중" />
      ) : moviesQuery.isError ? (
        <ErrorBlock error={moviesQuery.error} onRetry={() => void moviesQuery.refetch()} />
      ) : moviesQuery.data.length === 0 ? (
        <EmptyBlock>
          아직 등록된 영화가 없어요.{' '}
          {viewer.status === 'member' ? (
            <Link to="/movies/new">첫 영화를 등록해 보세요.</Link>
          ) : (
            <Link to="/sign-up">가입하고 첫 영화를 등록해 보세요.</Link>
          )}
        </EmptyBlock>
      ) : (
        <ol className="home__grid">
          {moviesQuery.data.map((movie, index) => (
            <li key={movie.id}>
              <MovieCard movie={movie} priority={index < EAGER_POSTERS} />
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
