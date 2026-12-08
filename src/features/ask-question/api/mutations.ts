import { useMutation, useQueryClient } from '@tanstack/react-query';
import { movieKeys } from '~/entities/movie';
import { createQuestion, deleteQuestion, questionKeys, updateQuestion } from '~/entities/question';

/** 질문이 바뀌면 그 영화의 질문 목록과 질문 수(영화 요약)가 함께 바뀐다. */
function useInvalidateQuestions(movieId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: questionKeys.byMovie(movieId) }),
      queryClient.invalidateQueries({ queryKey: movieKeys.all }),
    ]);
}

interface SaveQuestionVariables {
  /** 고치는 중이면 기존 질문 id, 처음 쓰면 null */
  questionId: string | null;
  body: string;
}

export function useSaveQuestion(movieId: string) {
  const invalidate = useInvalidateQuestions(movieId);
  return useMutation({
    mutationFn: ({ questionId, body }: SaveQuestionVariables) =>
      questionId === null ? createQuestion(movieId, body) : updateQuestion(questionId, body),
    onSuccess: invalidate,
  });
}

export function useDeleteQuestion(movieId: string) {
  const invalidate = useInvalidateQuestions(movieId);
  return useMutation({ mutationFn: deleteQuestion, onSuccess: invalidate });
}
