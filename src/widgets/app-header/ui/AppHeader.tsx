import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { signOut } from '~/features/auth';
import { SITE_NAME } from '~/shared/config';
import { Button } from '~/shared/ui';
import './app-header.css';

export function AppHeader() {
  const viewer = useViewer();
  const location = useLocation();
  const navigate = useNavigate();
  const next = encodeURIComponent(location.pathname + location.search);

  async function handleSignOut() {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      window.alert(error instanceof Error ? error.message : '로그아웃하지 못했어요.');
    }
  }

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="app-header__brand">
          {SITE_NAME}
        </Link>
        <nav aria-label="주요 메뉴" className="app-header__nav">
          {viewer.status === 'member' && (
            <NavLink to="/movies/new" className="app-header__link">
              영화 등록
            </NavLink>
          )}
        </nav>
        <div className="app-header__viewer">
          {viewer.status === 'member' ? (
            <>
              <span className="app-header__nickname">{viewer.nickname}</span>
              <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
                로그아웃
              </Button>
            </>
          ) : viewer.status === 'guest' ? (
            <>
              <Link to={`/sign-in?next=${next}`} className="btn btn--ghost btn--sm">
                로그인
              </Link>
              <Link to={`/sign-up?next=${next}`} className="btn btn--primary btn--sm">
                가입
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
