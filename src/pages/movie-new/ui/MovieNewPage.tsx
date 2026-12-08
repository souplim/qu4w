import { Navigate } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { MovieSearch } from '~/features/register-movie';
import { LoadingBlock } from '~/shared/ui';
import './movie-new-page.css';

export function MovieNewPage() {
  const viewer = useViewer();
  if (viewer.status === 'loading') {
    return (
      <main className="app-main">
        <LoadingBlock />
      </main>
    );
  }
  if (viewer.status === 'guest') return <Navigate to="/sign-in?next=%2Fmovies%2Fnew" replace />;

  return (
    <main className="app-main movie-new">
      <header className="movie-new__head">
        <p className="movie-new__eyebrow">영화 등록</p>
        <h1 className="movie-new__title">어떤 영화를 함께 이야기할까요?</h1>
        <p className="movie-new__lead">TMDB 에서 찾아 고르면 포스터와 줄거리가 함께 등록됩니다.</p>
      </header>
      <MovieSearch />
    </main>
  );
}
