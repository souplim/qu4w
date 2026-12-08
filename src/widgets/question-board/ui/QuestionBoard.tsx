import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { QuestionItem, useQuestions } from '~/entities/question';
import { useViewerId } from '~/entities/viewer';
import { DeleteQuestionButton, QuestionForm } from '~/features/ask-question';
import { Button, EmptyBlock, ErrorBlock, LoadingBlock } from '~/shared/ui';

/** 영화를 두고 나누고 싶은 질문들. 답글 없이 질문만 쌓인다. */
export function QuestionBoard({ movieId }: { movieId: string }) {
  const viewerId = useViewerId();
  const questionsQuery = useQuestions(movieId);
  const location = useLocation();
  // 한 번에 질문 하나만 고친다
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-8">
      {viewerId === null ? (
        <p className="rounded-xl bg-muted/60 px-5 py-4 text-muted-foreground [&_a]:font-semibold [&_a]:text-primary [&_a]:underline-offset-4 [&_a:hover]:underline">
          <Link to={`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`}>로그인</Link>
          하고 질문을 올려 보세요.
        </p>
      ) : (
        <QuestionForm movieId={movieId} />
      )}

      {questionsQuery.isPending ? (
        <LoadingBlock label="질문 불러오는 중" />
      ) : questionsQuery.isError ? (
        <ErrorBlock error={questionsQuery.error} onRetry={() => void questionsQuery.refetch()} />
      ) : questionsQuery.data.length === 0 ? (
        <EmptyBlock>아직 올라온 질문이 없어요. 첫 질문을 던져 보세요.</EmptyBlock>
      ) : (
        <div className="flex flex-col gap-3">
          {questionsQuery.data.map((question) =>
            question.id === editingId ? (
              <QuestionForm
                key={question.id}
                movieId={movieId}
                existing={question}
                onDone={() => setEditingId(null)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <QuestionItem
                key={question.id}
                question={question}
                actions={
                  question.authorId === viewerId ? (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => setEditingId(question.id)}>
                        수정
                      </Button>
                      <DeleteQuestionButton movieId={movieId} questionId={question.id} />
                    </>
                  ) : undefined
                }
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}
