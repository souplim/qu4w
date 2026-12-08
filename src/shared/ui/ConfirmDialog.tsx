import { type MouseEvent, type ReactNode, type SyntheticEvent, useEffect, useId, useRef } from 'react';
import { Button } from './Button';
import './confirm-dialog.css';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pendingLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  isPending?: boolean;
  /** 실패했을 때 모달을 닫지 않고 그 자리에서 이유를 보여 준다 */
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * 되돌릴 수 없는 액션 앞에 세우는 확인 모달.
 *
 * 네이티브 <dialog> 위에 올린다. 포커스 트랩, ESC, 최상위 레이어를
 * 브라우저가 이미 해결해 주므로 우리가 다시 만들지 않는다.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  pendingLabel = '처리 중',
  cancelLabel = '취소',
  tone = 'danger',
  isPending = false,
  error = null,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // 네이티브 모달은 배경 스크롤을 막아 주지 않는다. 모바일에서 특히 티가 난다.
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // ESC 도 취소 버튼과 같은 경로를 타게 한다. 닫힘 여부는 부모의 open 이 정한다.
  function handleCancelEvent(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    if (isPending) return;
    onCancel();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== dialogRef.current) return;
    if (isPending) return;
    onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      className={`confirm confirm--${tone}`}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={handleCancelEvent}
      onClick={handleBackdropClick}
    >
      <div className="confirm__panel">
        <p className="confirm__eyebrow">{tone === 'danger' ? '되돌릴 수 없습니다' : '확인'}</p>

        <h2 id={titleId} className="confirm__title">
          {title}
        </h2>

        <p id={descriptionId} className="confirm__body">
          {description}
        </p>

        {error !== null && (
          <p className="confirm__error" role="alert">
            {error}
          </p>
        )}

        <div className="confirm__actions">
          {/* 파괴적 액션이므로 열었을 때 포커스는 안전한 쪽에 둔다 */}
          <Button variant="ghost" onClick={onCancel} disabled={isPending} autoFocus>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger-solid' : 'primary'}
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
