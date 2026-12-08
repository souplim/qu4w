import type { ReactNode } from 'react';
import { formatDate } from '~/shared/lib';
import type { Question } from '../model/types';

interface QuestionItemProps {
  question: Question;
  actions?: ReactNode;
}

export function QuestionItem({ question, actions }: QuestionItemProps) {
  // 수정된 적 있으면 수정일, 아니면 등록일 — 마지막으로 손댄 날짜 하나만 보여준다
  const lastDate = question.updatedAt ?? question.createdAt;
  return (
    <article className="grid grid-cols-[auto_1fr] gap-4 rounded-xl border bg-card px-5 py-4 shadow-sm">
      <span className="text-xl leading-tight font-bold text-primary" aria-hidden="true">
        Q
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="text-lg wrap-anywhere whitespace-pre-wrap">{question.body}</p>
        <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground/80">{question.authorNickname}</span>
          <time dateTime={lastDate}>{formatDate(lastDate)}{question.updatedAt !== null && <span className="text-muted-foreground/60"> 수정됨</span>}</time>
          {actions !== undefined && <span className="ml-auto flex gap-1">{actions}</span>}
        </footer>
      </div>
    </article>
  );
}
