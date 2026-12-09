import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { signInPath } from '~/shared/lib';
import { LoadingBlock, Page } from '~/shared/ui';

/**
 * 로그인하지 않은 방문자를 로그인 화면으로 보낸다. 보던 주소는 ?next= 로 남아
 * 로그인 뒤 그대로 돌아온다. 데이터는 이 가드가 아니라 RLS 가 막는다.
 */
export function MembersOnly() {
  const viewer = useViewer();
  const location = useLocation();

  if (viewer.status === 'loading') {
    return (
      <Page>
        <LoadingBlock />
      </Page>
    );
  }
  if (viewer.status === 'guest') {
    return <Navigate to={signInPath(location.pathname + location.search)} replace />;
  }
  return <Outlet />;
}
