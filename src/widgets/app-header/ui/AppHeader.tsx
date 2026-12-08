import { LogOut } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { signOut } from '~/features/auth';
import { SITE_NAME } from '~/shared/config';
import { Button, Logo } from '~/shared/ui';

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
    <header className="sticky top-0 z-10 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-6xl items-center gap-3 px-[clamp(1rem,0.5rem+2.5vw,2.5rem)] sm:gap-6">
        <Link to="/" className="inline-flex rounded-sm transition-opacity hover:opacity-85" aria-label={`${SITE_NAME} 홈`}>
          <Logo />
        </Link>
        <div className="ml-auto flex items-center gap-2">
          {viewer.status === 'member' ? (
            <>
              <span className="hidden max-w-40 truncate text-sm font-semibold sm:inline">{viewer.nickname}</span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="로그아웃"
                title="로그아웃"
                onClick={() => void handleSignOut()}
              >
                <LogOut aria-hidden="true" />
              </Button>
            </>
          ) : viewer.status === 'guest' ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to={`/sign-in?next=${next}`}>로그인</Link>
              </Button>
              <Button asChild size="sm">
                <Link to={`/sign-up?next=${next}`}>가입</Link>
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
