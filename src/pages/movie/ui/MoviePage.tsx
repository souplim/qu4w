import { MessageCircleQuestion, Star } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { MeetingInfo, type MovieSummary, hasMeeting, posterUrl, useMovieSummary } from '~/entities/movie';
import { useViewerId } from '~/entities/viewer';
import { DeleteMovieButton } from '~/features/delete-movie';
import { EditMeetingForm } from '~/features/edit-meeting';
import {
  Button,
  EmptyBlock,
  ErrorBlock,
  LoadingBlock,
  Page,
  Poster,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '~/shared/ui';
import { QuestionBoard } from '~/widgets/question-board';
import { ReviewBoard } from '~/widgets/review-board';

type Tab = 'reviews' | 'questions';

export function MoviePage() {
  const { id = '' } = useParams();
  const movieQuery = useMovieSummary(id);

  if (movieQuery.isPending) {
    return (
      <Page>
        <LoadingBlock label="영화 불러오는 중" />
      </Page>
    );
  }
  if (movieQuery.isError) {
    return (
      <Page>
        <ErrorBlock error={movieQuery.error} onRetry={() => void movieQuery.refetch()} />
      </Page>
    );
  }
  if (movieQuery.data === null) {
    return (
      <Page>
        <EmptyBlock>
          찾는 영화가 없어요. <Link to="/">목록으로 돌아가기</Link>
        </EmptyBlock>
      </Page>
    );
  }
  return <MovieDetail movie={movieQuery.data} />;
}

const TAB_TRIGGER = 'h-auto flex-none gap-2 rounded-lg px-5 py-2 text-base font-bold data-[state=active]:text-foreground';

function MovieDetail({ movie }: { movie: MovieSummary }) {
  const [params, setParams] = useSearchParams();
  // 탭은 공유할 수 있도록 주소(?tab=)에 둔다. 질문 탭 링크를 그대로 단톡방에 붙일 수 있다.
  const tab: Tab = params.get('tab') === 'questions' ? 'questions' : 'reviews';
  const showOriginal = movie.originalTitle !== '' && movie.originalTitle !== movie.title;
  const viewerId = useViewerId();
  const isRegistrant = viewerId !== null && viewerId === movie.createdBy;

  function handleTabChange(value: string) {
    setParams(value === 'questions' ? { tab: 'questions' } : {}, { replace: true });
  }

  return (
    <Page width="narrow">
      {/* 모바일에서 주로 보므로 작품 정보와 리뷰·질문을 한 줄기 폭에 쌓는다.
          포스터 옆에는 연도·제목만 두고, 줄거리·모임은 아래로 내려 본문 폭을 그대로 쓴다.
          버튼은 다루는 대상 곁에 둔다: 영화 삭제는 제목 옆, 모임 수정은 모임 영역 머리에. */}
      <article className="flex flex-col gap-5" aria-labelledby="movie-title">
        <div className="grid grid-cols-[7.5rem_1fr] items-end gap-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <Poster
            src={posterUrl(movie.posterPath, 'w342')}
            title={movie.title}
            width={342}
            priority
            className="shadow-lift ring-1 ring-primary/30"
          />
          <div className="flex min-w-0 flex-col gap-2 pb-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold tracking-[0.18em] text-rating">{movie.releaseYear ?? '연도 미상'}</p>
              {isRegistrant && <DeleteMovieButton movie={movie} />}
            </div>
            <h1 id="movie-title" className="text-display font-bold break-keep">
              {movie.title}
            </h1>
            {showOriginal && <p className="text-muted-foreground italic">{movie.originalTitle}</p>}
          </div>
        </div>
        {movie.overview !== '' && <p className="leading-7 text-muted-foreground">{movie.overview}</p>}
        <MeetingSection movie={movie} canEdit={isRegistrant} />
      </article>

      <Tabs value={tab} onValueChange={handleTabChange} className="mt-10 gap-0">
        <TabsList aria-label="영화 이야기" className="gap-1 rounded-xl p-1 group-data-[orientation=horizontal]/tabs:h-auto">
          <TabsTrigger value="reviews" className={TAB_TRIGGER}>
            <Star aria-hidden="true" />
            별점·리뷰 <span className="text-sm font-medium tabular-nums">{movie.reviewCount}</span>
          </TabsTrigger>
          <TabsTrigger value="questions" className={TAB_TRIGGER}>
            <MessageCircleQuestion aria-hidden="true" />
            질문 <span className="text-sm font-medium tabular-nums">{movie.questionCount}</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="reviews" className="pt-6">
          <ReviewBoard movie={movie} />
        </TabsContent>
        <TabsContent value="questions" className="pt-6">
          <QuestionBoard movieId={movie.id} />
        </TabsContent>
      </Tabs>
    </Page>
  );
}

/** 모임 날짜·장소와, 등록한 회원에게만 보이는 수정 버튼. 정해진 모임도 권한도 없으면 영역째 숨긴다. */
function MeetingSection({ movie, canEdit }: { movie: MovieSummary; canEdit: boolean }) {
  const [isEditing, setIsEditing] = useState(false);
  const isSet = hasMeeting(movie.meeting);
  if (!isSet && !canEdit) return null;

  return (
    <section aria-labelledby="meeting-heading" className="flex flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h2 id="meeting-heading" className="text-sm font-bold text-muted-foreground">
          모임
        </h2>
        {canEdit && !isEditing && (
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
            {isSet ? '모임 수정' : '모임 정하기'}
          </Button>
        )}
      </div>
      {isEditing ? (
        <EditMeetingForm movieId={movie.id} meeting={movie.meeting} onDone={() => setIsEditing(false)} />
      ) : (
        <MeetingInfo meeting={movie.meeting} />
      )}
    </section>
  );
}
