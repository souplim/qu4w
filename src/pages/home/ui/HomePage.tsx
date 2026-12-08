import { Plus } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { MovieCard, type MovieSort, useMovieSummaries } from '~/entities/movie';
import { useViewer } from '~/entities/viewer';
import { Button, EmptyBlock, ErrorBlock, LoadingBlock, Page, ToggleGroup, ToggleGroupItem } from '~/shared/ui';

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

  function handleSortChange(value: string) {
    // 이미 고른 항목을 다시 누르면 빈 값이 온다. 정렬은 항상 하나가 골라져 있어야 한다.
    if (value === '') return;
    const next = parseSort(value);
    setParams(next === 'recent' ? {} : { sort: next }, { replace: true });
  }

  return (
    <Page>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="sr-only">영화 목록</h1>
        <div className="flex items-center gap-4">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            aria-label="정렬"
            value={sort}
            onValueChange={handleSortChange}
          >
            {SORTS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="px-4 data-[state=on]:border-primary/60 data-[state=on]:bg-accent data-[state=on]:text-foreground"
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {moviesQuery.isSuccess && (
            <p className="text-sm font-semibold text-muted-foreground tabular-nums">
              {moviesQuery.data.length}편
            </p>
          )}
        </div>
        {viewer.status === 'member' && (
          <Button asChild>
            <Link to="/movies/new">
              <Plus aria-hidden="true" />
              영화 등록하기
            </Link>
          </Button>
        )}
      </header>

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
        <ol className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] sm:gap-x-6 sm:gap-y-12">
          {moviesQuery.data.map((movie, index) => (
            <li key={movie.id}>
              <MovieCard movie={movie} priority={index < EAGER_POSTERS} />
            </li>
          ))}
        </ol>
      )}
    </Page>
  );
}
