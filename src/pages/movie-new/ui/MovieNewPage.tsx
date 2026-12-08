import { Navigate } from 'react-router-dom';
import { useViewer } from '~/entities/viewer';
import { MovieSearch } from '~/features/register-movie';
import { LoadingBlock, Page, PageHeading } from '~/shared/ui';

export function MovieNewPage() {
  const viewer = useViewer();
  if (viewer.status === 'loading') {
    return (
      <Page>
        <LoadingBlock />
      </Page>
    );
  }
  if (viewer.status === 'guest') return <Navigate to="/sign-in?next=%2Fmovies%2Fnew" replace />;

  return (
    <Page width="narrow" className="flex flex-col gap-8">
      <PageHeading
        eyebrow="영화 등록"
        title="어떤 영화를 함께 이야기할까요?"
        lead="제목으로 찾아 고른 뒤, 모임 날짜와 장소를 정해 등록합니다."
      />
      <MovieSearch />
    </Page>
  );
}
