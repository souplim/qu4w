import { type FormEvent, useState } from 'react';
import { type NewMovie, posterUrl } from '~/entities/movie';
import { Search } from 'lucide-react';
import { Button, EmptyBlock, ErrorBlock, Input, Label, LoadingBlock, Poster } from '~/shared/ui';
import { useTmdbSearch } from '../api/searchTmdb';
import { RegisterMovieForm } from './RegisterMovieForm';

const MAX_QUERY = 100;

/** TMDB 에서 영화를 찾아 고르면, 모임 정보를 적는 단계로 넘어간다. */
export function MovieSearch() {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const search = useTmdbSearch(query);
  const [selected, setSelected] = useState<NewMovie | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(draft.trim());
  }

  // 검색어와 결과는 그대로 두어, '다른 영화 고르기'를 누르면 보던 목록으로 돌아간다.
  if (selected !== null) return <RegisterMovieForm movie={selected} onBack={() => setSelected(null)} />;

  return (
    <div className="flex flex-col gap-6">
      <form className="flex gap-2" role="search" onSubmit={handleSubmit}>
        <Label htmlFor="movie-search-input" className="sr-only">
          영화 제목
        </Label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="movie-search-input"
            className="h-13 pl-12 text-lg font-semibold md:text-lg"
            type="search"
            placeholder="영화 제목을 입력하세요"
            maxLength={MAX_QUERY}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            autoFocus
          />
        </div>
        <Button type="submit" size="lg" className="h-13 px-7" disabled={draft.trim() === ''}>
          검색
        </Button>
      </form>

      {query === '' ? null : search.isPending ? (
        <LoadingBlock label="찾는 중" />
      ) : search.isError ? (
        <ErrorBlock error={search.error} onRetry={() => void search.refetch()} />
      ) : search.data.length === 0 ? (
        <EmptyBlock>‘{query}’ 에 맞는 영화를 찾지 못했어요. 원제나 다른 표기로 찾아보세요.</EmptyBlock>
      ) : (
        <ol className="flex flex-col gap-3" aria-label={`‘${query}’ 검색 결과`}>
          {search.data.map((movie) => (
            // 제목 버튼의 ::after 가 카드 전체를 덮어 카드 어디를 눌러도 이 영화를 고른다.
            <li
              key={movie.tmdbId}
              className="relative grid grid-cols-[3.5rem_1fr] items-start gap-4 rounded-xl border bg-card p-4 shadow-sm transition-[transform,box-shadow] duration-300 ease-out has-[button:hover]:-translate-y-1 has-[button:hover]:shadow-lift has-[button:focus-visible]:-translate-y-1 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ring sm:grid-cols-[4.5rem_1fr]"
            >
              <Poster src={posterUrl(movie.posterPath, 'w185')} title={movie.title} width={92} />
              <div className="flex min-w-0 flex-col gap-1">
                <button
                  type="button"
                  className="cursor-pointer text-left text-lg font-bold outline-none after:absolute after:inset-0 after:rounded-xl"
                  onClick={() => setSelected(movie)}
                >
                  {movie.title}
                </button>
                <p className="text-xs text-muted-foreground">
                  {movie.releaseYear ?? '연도 미상'}
                  {movie.originalTitle !== movie.title && movie.originalTitle !== '' && <> · {movie.originalTitle}</>}
                </p>
                {movie.overview !== '' && <p className="line-clamp-2 text-sm text-muted-foreground">{movie.overview}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
