import { type FormEvent, useState } from 'react';
import { QUESTION_BODY_RULE } from '~/entities/question';
import { countChars, validateLength } from '~/shared/lib';
import { Button, TextAreaField } from '~/shared/ui';
import { useAskQuestion } from '../api/mutations';
import './question-form.css';

export function QuestionForm({ movieId }: { movieId: string }) {
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const ask = useAskQuestion(movieId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextError = validateLength(body, QUESTION_BODY_RULE);
    setError(nextError);
    if (nextError !== null) return;
    ask.mutate(body, { onSuccess: () => setBody('') });
  }

  return (
    <form className="question-form" onSubmit={handleSubmit} noValidate>
      <TextAreaField
        label="함께 이야기하고 싶은 질문"
        hint={`${countChars(body)}/${QUESTION_BODY_RULE.max}자`}
        placeholder="예) 마지막 장면의 계단은 무엇을 뜻했을까요?"
        rows={3}
        value={body}
        error={error ?? (ask.isError ? ask.error.message : null)}
        disabled={ask.isPending}
        onChange={(event) => setBody(event.target.value)}
      />
      <Button type="submit" disabled={ask.isPending}>
        {ask.isPending ? '올리는 중' : '질문 올리기'}
      </Button>
    </form>
  );
}
