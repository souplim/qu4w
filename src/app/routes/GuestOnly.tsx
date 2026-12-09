import { Navigate, Outlet, useSearchParams } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { safeNextPath } from '~/shared/lib';
import { LoadingBlock, Page } from '~/shared/ui';

/**
 * 로그인·가입 화면을 비회원에게만 보여준다. 이미 로그인했으면 ?next= 로 보낸다.
 * 저장된 세션을 확인하는 동안에는 폼을 그리지 않는다 — 그러지 않으면 로그인한 사람에게
 * 로그인 화면이 잠깐 보였다가 홈으로 넘어간다.
 */
export function GuestOnly() {
  const viewer = useViewer();
  const [params] = useSearchParams();

  if (viewer.status === 'loading') {
    return (
      <Page>
        <LoadingBlock />
      </Page>
    );
  }
  if (viewer.status === 'member') {
    return <Navigate to={safeNextPath(params.get('next'))} replace />;
  }
  return <Outlet />;
}
