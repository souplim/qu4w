import type { ReactNode } from 'react';
import './feedback.css';

export function LoadingBlock({ label = '불러오는 중' }: { label?: string }) {
  return (
    <div className="feedback" role="status" aria-live="polite">
      <span className="feedback__dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="feedback__text">{label}</span>
    </div>
  );
}

export function ErrorBlock({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';

  return (
    <div className="feedback feedback--error" role="alert">
      <span className="feedback__text">{message}</span>
      {onRetry !== undefined && (
        <button type="button" className="feedback__retry" onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  );
}

export function EmptyBlock({ children }: { children: ReactNode }) {
  return <div className="feedback feedback--empty">{children}</div>;
}
