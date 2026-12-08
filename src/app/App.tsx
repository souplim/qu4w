import { AppHeader } from '~/widgets/app-header';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <div className="app-shell">
      <AppHeader />
      <AppRoutes />
      <footer className="app-footer">영화 정보와 포스터는 TMDB 에서 가져옵니다. 이 사이트는 TMDB 의 인증이나 보증을 받지 않았습니다.</footer>
    </div>
  );
}
