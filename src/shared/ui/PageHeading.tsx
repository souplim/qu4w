import type { ReactNode } from 'react';

interface PageHeadingProps {
  /** 제목 위 작은 머리말. 예: '영화 등록' */
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
}

/** 페이지 맨 위 제목 묶음. 머리말은 보라, 제목은 굵게, 설명은 흐리게. */
export function PageHeading({ eyebrow, title, lead }: PageHeadingProps) {
  return (
    <header className="flex flex-col gap-2">
      {eyebrow !== undefined && (
        <p className="text-xs font-extrabold tracking-[0.18em] text-rating">{eyebrow}</p>
      )}
      <h1 className="text-display font-bold">{title}</h1>
      {lead !== undefined && <p className="text-muted-foreground">{lead}</p>}
    </header>
  );
}
