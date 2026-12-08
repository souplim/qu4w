import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog';
import { Button } from './button';
import { FormError } from './Feedback';
import { Spinner } from './spinner';

interface DeleteButtonProps {
  /** 확인 모달의 제목. 예: '리뷰를 지울까요?' */
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

/** 지우기 전에 한 번 묻는 삭제 버튼. 실패하면 모달을 닫지 않고 그 자리에서 이유를 보여 준다. */
export function DeleteButton({ title, description, onConfirm }: DeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setIsPending(true);
    setError(null);
    try {
      await onConfirm();
      setOpen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '삭제하지 못했어요.');
    } finally {
      setIsPending(false);
    }
  }

  function handleOpenChange(next: boolean) {
    // 지우는 중에는 ESC·바깥 클릭으로 닫지 않는다. 결과를 못 본 채 모달이 사라진다.
    if (isPending) return;
    setOpen(next);
    if (!next) setError(null);
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
          삭제
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error !== null && <FormError>{error}</FormError>}
        <AlertDialogFooter>
          {/* 파괴적 액션이므로 열었을 때 포커스는 안전한 쪽(취소)에 둔다 — Radix 기본 동작 */}
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          {/* AlertDialogAction 은 누르는 즉시 닫히므로, 실패를 보여 주려고 일반 버튼을 쓴다 */}
          <Button variant="destructive" disabled={isPending} onClick={() => void handleConfirm()}>
            {isPending && <Spinner aria-hidden="true" role="presentation" />}
            삭제
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
