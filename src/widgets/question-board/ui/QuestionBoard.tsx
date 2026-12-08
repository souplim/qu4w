import { Link, useLocation } from 'react-router-dom';
import { QuestionItem, useQuestions } from '~/entities/question';
import { useViewerId } from '~/entities/viewer';
import { DeleteQuestionButton, QuestionForm } from '~/features/ask-question';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '~/shared/ui';
import './question-board.css';

/** 영화를 두고 나누고 싶은 질문들. 답글 없이 질문만 쌓인다. */
export function QuestionBoard({ movieId }: { movieId: string }) {
  const viewerId = useViewerId();
  const questionsQuery = useQuestions(movieId);
  const location = useLocation();

  return (
    <div className="question-board">
      {viewerId === null ? (
        <p className="question-board__prompt">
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
        <div>
          {questionsQuery.data.map((question) => (
            <QuestionItem
              key={question.id}
              question={question}
              actions={
                question.authorId === viewerId ? (
                  <DeleteQuestionButton movieId={movieId} questionId={question.id} />
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
