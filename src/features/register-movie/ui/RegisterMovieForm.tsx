import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { MeetingFields, type NewMovie, posterUrl, useMeetingDraft, useRegisterMovie } from '~/entities/movie';
import { Button, Card, CardContent, FormError, Poster, Spinner } from '~/shared/ui';

interface RegisterMovieFormProps {
  movie: NewMovie;
  /** 검색 결과로 돌아가 다른 영화를 고른다 */
  onBack: () => void;
}

/** 고른 영화에 모임 날짜·시간·장소를 붙여 등록한다. 모임 정보는 비워 둬도 된다. */
export function RegisterMovieForm({ movie, onBack }: RegisterMovieFormProps) {
  const meetingDraft = useMeetingDraft();
  const register = useRegisterMovie();
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const meeting = meetingDraft.submit();
    if (meeting === null) return;
    register.mutate(
      { movie, meeting },
      { onSuccess: (result) => navigate(`/movies/${result.id}`) },
    );
  }

  return (
    <Card className="border-primary/30">
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-[4.5rem_1fr] items-start gap-4">
          <Poster src={posterUrl(movie.posterPath, 'w185')} title={movie.title} width={92} />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-xl font-bold">{movie.title}</p>
            <p className="text-xs text-muted-foreground">{movie.releaseYear ?? '연도 미상'}</p>
          </div>
        </div>

        <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
          <MeetingFields state={meetingDraft} disabled={register.isPending} />

          {register.isError && <FormError>{register.error.message}</FormError>}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onBack} disabled={register.isPending}>
              다른 영화 고르기
            </Button>
            <Button type="submit" disabled={register.isPending}>
              {register.isPending && <Spinner aria-hidden="true" role="presentation" />}
              영화 등록
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
