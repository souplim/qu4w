import type { FormEvent } from 'react';
import { type Meeting, MeetingFields, useMeetingDraft, useUpdateMeeting } from '~/entities/movie';
import { Button, Card, CardContent, FormError, Spinner } from '~/shared/ui';

interface EditMeetingFormProps {
  movieId: string;
  meeting: Meeting;
  onDone: () => void;
}

/** 등록한 회원이 모임 날짜·시간·장소를 고친다. 칸을 비우면 그 정보를 지운다. */
export function EditMeetingForm({ movieId, meeting, onDone }: EditMeetingFormProps) {
  const meetingDraft = useMeetingDraft(meeting);
  const save = useUpdateMeeting(movieId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = meetingDraft.submit();
    if (next === null) return;
    save.mutate(next, { onSuccess: onDone });
  }

  return (
    <Card className="border-primary/30">
      <CardContent>
        <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
          <MeetingFields state={meetingDraft} disabled={save.isPending} />
          {save.isError && <FormError>{save.error.message}</FormError>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onDone} disabled={save.isPending}>
              취소
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Spinner aria-hidden="true" role="presentation" />}
              저장
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
