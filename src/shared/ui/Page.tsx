import type { ComponentProps } from 'react';
import { cn } from '~/shared/lib/cn';

interface PageProps extends ComponentProps<'main'> {
  /** narrow: 글 읽기·폼 화면. wide: 포스터 그리드 같은 목록 화면 */
  width?: 'wide' | 'narrow';
}

/** 화면 하나의 본문. 폭과 바깥 여백을 모든 페이지가 같게 쓴다. */
export function Page({ width = 'wide', className, ...props }: PageProps) {
  return (
    <main
      className={cn(
        'mx-auto w-full flex-1 px-[clamp(1rem,0.5rem+2.5vw,2.5rem)] pt-8 pb-18',
        width === 'wide' ? 'max-w-6xl' : 'max-w-2xl',
        className,
      )}
      {...props}
    />
  );
}
