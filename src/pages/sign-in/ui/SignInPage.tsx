import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { SignInForm } from '~/features/auth';
import { safeNextPath } from '~/shared/lib';
import { AuthLayout } from '~/shared/ui';

export function SignInPage() {
  const viewer = useViewer();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeNextPath(params.get('next'));

  if (viewer.status === 'member') return <Navigate to={next} replace />;

  return (
    <AuthLayout
      title="로그인"
      footer={
        <>
          아직 회원이 아니라면 <Link to={`/sign-up?next=${encodeURIComponent(next)}`}>가입하기</Link>
        </>
      }
    >
      <SignInForm onSuccess={() => navigate(next, { replace: true })} />
    </AuthLayout>
  );
}
