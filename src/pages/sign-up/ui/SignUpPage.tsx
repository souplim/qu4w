import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { SignUpForm } from '~/features/auth';
import { safeNextPath } from '~/shared/lib';
import { AuthLayout } from '~/shared/ui';

export function SignUpPage() {
  const viewer = useViewer();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeNextPath(params.get('next'));

  if (viewer.status === 'member') return <Navigate to={next} replace />;

  return (
    <AuthLayout
      title="가입하기"
      lead="별점과 리뷰를 남기고, 영화를 등록하고, 질문을 올릴 수 있어요."
      footer={
        <>
          이미 회원이라면 <Link to={`/sign-in?next=${encodeURIComponent(next)}`}>로그인</Link>
        </>
      }
    >
      <SignUpForm onSignedIn={() => navigate(next, { replace: true })} />
    </AuthLayout>
  );
}
