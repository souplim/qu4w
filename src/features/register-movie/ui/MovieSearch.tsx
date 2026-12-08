import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { type NewMovie, posterUrl, useRegisterMovie } from '~/entities/movie';
import { Button, EmptyBlock, ErrorBlock, LoadingBlock, Poster } from '~/shared/ui';
import { useTmdbSearch } from '../api/searchTmdb';
import './movie-search.css';

const MAX_QUERY = 100;

/** TMDB 에서 영화를 찾아 등록한다. 이미 등록된 영화를 고르면 그 영화로 바로 간다. */
export function MovieSearch() {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const search = useTmdbSearch(query);
  const register = useRegisterMovie();
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(draft.trim());
  }

  function handleRegister(movie: NewMovie) {
    register.mutate(movie, {
      onSuccess: (result) => navigate(`/movies/${result.id}`),
    });
  }

  return (
    <div className="movie-search">
      <form className="movie-search__form" role="search" onSubmit={handleSubmit}>
        <label htmlFor="movie-search-input" className="visually-hidden">
          영화 제목
        </label>
        <input
          id="movie-search-input"
          className="movie-search__input"
          type="search"
          placeholder="영화 제목을 입력하세요"
          maxLength={MAX_QUERY}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          autoFocus
        />
        <Button type="submit" size="lg" disabled={draft.trim() === ''}>
          검색
        </Button>
      </form>

      {register.isError && <ErrorBlock error={register.error} />}

      {query === '' ? null : search.isPending ? (
        <LoadingBlock label="TMDB 에서 찾는 중" />
      ) : search.isError ? (
        <ErrorBlock error={search.error} onRetry={() => void search.refetch()} />
      ) : search.data.length === 0 ? (
        <EmptyBlock>‘{query}’ 에 맞는 영화를 찾지 못했어요. 원제나 다른 표기로 찾아보세요.</EmptyBlock>
      ) : (
        <ol className="movie-search__results" aria-label={`‘${query}’ 검색 결과`}>
          {search.data.map((movie) => (
            <li key={movie.tmdbId} className="movie-search__result">
              <div className="movie-search__poster">
                <Poster src={posterUrl(movie.posterPath, 'w185')} title={movie.title} width={92} />
              </div>
              <div className="movie-search__info">
                <p className="movie-search__title">{movie.title}</p>
                <p className="movie-search__meta">
                  {movie.releaseYear ?? '연도 미상'}
                  {movie.originalTitle !== movie.title && movie.originalTitle !== '' && <> · {movie.originalTitle}</>}
                </p>
                {movie.overview !== '' && <p className="movie-search__overview">{movie.overview}</p>}
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={register.isPending}
                onClick={() => handleRegister(movie)}
              >
                {register.isPending && register.variables?.tmdbId === movie.tmdbId ? '등록 중' : '고르기'}
              </Button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
