import { Star as StarIcon } from 'lucide-react';
import type { StarFill } from '~/shared/lib';
import { cn } from '~/shared/lib/cn';

/**
 * 별 하나. 빈 별 위에 별점 색 별을 겹치고, 반 별은 위쪽 별의 왼쪽 절반만 보이게 자른다.
 * 크기는 부모의 size-* 로 정한다.
 */
export function Star({ fill, className }: { fill: StarFill; className?: string }) {
  return (
    <span className={cn('relative inline-block shrink-0', className)} aria-hidden="true">
      <StarIcon className="size-full fill-rating-empty stroke-none" />
      {fill !== 'empty' && (
        <span className={cn('absolute inset-y-0 left-0 overflow-hidden', fill === 'half' ? 'w-1/2' : 'w-full')}>
          <StarIcon className="size-full max-w-none fill-rating stroke-none" style={{ width: 'var(--star-size)' }} />
        </span>
      )}
    </span>
  );
}
