import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from './alert';
import { Button } from './button';
import { Empty, EmptyDescription } from './empty';
import { Spinner } from './spinner';

/** 목록·화면을 불러오는 동안 그 자리에 두는 표시. */
export function LoadingBlock({ label = '불러오는 중' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground" role="status" aria-live="polite">
      <Spinner className="text-primary" aria-hidden="true" role="presentation" />
      <span>{label}</span>
    </div>
  );
}

/** 불러오기·저장 실패. 다시 시도할 수 있으면 버튼을 붙인다. */
export function ErrorBlock({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';

  return (
    <Alert variant="destructive">
      <CircleAlert />
      <AlertTitle>문제가 생겼어요</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        {onRetry !== undefined && (
          <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
            다시 시도
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

/** 보여 줄 것이 없을 때. 다음에 할 일을 안내하는 문장과 링크를 담는다. */
export function EmptyBlock({ children }: { children: ReactNode }) {
  return (
    <Empty className="border md:p-10">
      <EmptyDescription className="[&>a]:text-primary">{children}</EmptyDescription>
    </Empty>
  );
}

/** 폼 하나가 통째로 실패했을 때 폼 안에 두는 짧은 경고. */
export function FormError({ children }: { children: ReactNode }) {
  return (
    <Alert variant="destructive" className="py-2">
      <CircleAlert />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}
