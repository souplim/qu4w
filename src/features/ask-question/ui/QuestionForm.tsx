import { type FormEvent, useState } from 'react';
import { QUESTION_BODY_RULE, type Question } from '~/entities/question';
import { countChars, validateLength } from '~/shared/lib';
import { Button, Card, CardContent, Spinner, TextAreaField } from '~/shared/ui';
import { useSaveQuestion } from '../api/mutations';

interface QuestionFormProps {
  movieId: string;
  /** 고치는 중이면 기존 질문 */
  existing?: Question;
  onDone?: () => void;
  onCancel?: () => void;
}

export function QuestionForm({ movieId, existing, onDone, onCancel }: QuestionFormProps) {
  const [body, setBody] = useState(existing?.body ?? '');
  const [error, setError] = useState<string | null>(null);
  const save = useSaveQuestion(movieId);
  const isEditing = existing !== undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextError = validateLength(body, QUESTION_BODY_RULE);
    setError(nextError);
    if (nextError !== null) return;
    save.mutate(
      { questionId: existing?.id ?? null, body },
      {
        onSuccess: () => {
          if (!isEditing) setBody('');
          onDone?.();
        },
      },
    );
  }

  return (
    <Card className="border-primary/30">
      <CardContent>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit} noValidate>
          <TextAreaField
            label="함께 이야기하고 싶은 질문"
            hint={`${countChars(body)}/${QUESTION_BODY_RULE.max}자`}
            placeholder="예) 마지막 장면의 계단은 무엇을 뜻했을까요?"
            rows={3}
            value={body}
            error={error ?? (save.isError ? save.error.message : null)}
            disabled={save.isPending}
            onChange={(event) => setBody(event.target.value)}
          />
          <div className="flex justify-end gap-2">
            {onCancel !== undefined && (
              <Button variant="ghost" onClick={onCancel} disabled={save.isPending}>
                취소
              </Button>
            )}
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Spinner aria-hidden="true" role="presentation" />}
              {isEditing ? '저장' : '질문 올리기'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
