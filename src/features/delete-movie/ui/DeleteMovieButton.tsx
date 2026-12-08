import { useNavigate } from 'react-router-dom';
import { type MovieSummary, useDeleteMovie } from '~/entities/movie';
import { DeleteButton } from '~/shared/ui';

interface DeleteMovieButtonProps {
  movie: Pick<MovieSummary, 'id' | 'title' | 'reviewCount' | 'questionCount'>;
}

function describeLoss(reviewCount: number, questionCount: number): string {
  const parts = [
    reviewCount > 0 ? `리뷰 ${reviewCount}개` : null,
    questionCount > 0 ? `질문 ${questionCount}개` : null,
  ].filter((part) => part !== null);
  const lost = parts.length > 0 ? `다른 회원이 남긴 ${parts.join('와 ')}도 함께 지워지고, ` : '';
  return `${lost}되돌릴 수 없어요.`;
}

/** 등록한 회원에게만 보이는 영화 삭제 버튼. 지우면 목록으로 돌아간다. */
export function DeleteMovieButton({ movie }: DeleteMovieButtonProps) {
  const remove = useDeleteMovie();
  const navigate = useNavigate();

  async function handleConfirm() {
    await remove.mutateAsync(movie.id);
    navigate('/', { replace: true });
  }

  return (
    <DeleteButton
      title={`‘${movie.title}’ 영화를 지울까요?`}
      description={describeLoss(movie.reviewCount, movie.questionCount)}
      onConfirm={handleConfirm}
    />
  );
}
