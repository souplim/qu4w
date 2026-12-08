import { AppHeader } from '~/widgets/app-header';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <AppRoutes />
      {/* TMDB 이용 약관이 요구하는 출처 표기. 약관 원문 문장과 공식 로고를 그대로 쓴다. */}
      <footer className="flex flex-col items-center gap-3 px-6 py-8 text-center text-xs text-muted-foreground">
        <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" aria-label="The Movie Database (TMDB)">
          <img src="/tmdb-logo.svg" alt="" width={110} height={14} className="h-3.5 w-auto" />
        </a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </footer>
    </div>
  );
}
