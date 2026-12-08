import { useState } from 'react';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';

interface DeleteButtonProps {
  /** 버튼과 확인 모달의 제목. 예: '리뷰 삭제' */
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

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        삭제
      </Button>
      <ConfirmDialog
        open={open}
        title={title}
        description={description}
        confirmLabel="삭제"
        pendingLabel="삭제하는 중"
        isPending={isPending}
        error={error}
        onConfirm={() => void handleConfirm()}
        onCancel={() => {
          setOpen(false);
          setError(null);
        }}
      />
    </>
  );
}
