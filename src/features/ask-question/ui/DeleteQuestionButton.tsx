import { DeleteButton } from '~/shared/ui';
import { useDeleteQuestion } from '../api/mutations';

interface DeleteQuestionButtonProps {
  movieId: string;
  questionId: string;
}

export function DeleteQuestionButton({ movieId, questionId }: DeleteQuestionButtonProps) {
  const remove = useDeleteQuestion(movieId);
  return (
    <DeleteButton
      title="질문을 지울까요?"
      description="지운 질문은 되살릴 수 없습니다."
      onConfirm={() => remove.mutateAsync(questionId)}
    />
  );
}
