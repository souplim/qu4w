import type { ReactNode } from 'react';
import { formatDate } from '~/shared/lib';
import type { Question } from '../model/types';
import './question-item.css';

interface QuestionItemProps {
  question: Question;
  actions?: ReactNode;
}

export function QuestionItem({ question, actions }: QuestionItemProps) {
  return (
    <article className="question-item">
      <span className="question-item__mark" aria-hidden="true">
        Q
      </span>
      <div className="question-item__content">
        <p className="question-item__body">{question.body}</p>
        <footer className="question-item__meta">
          <span className="question-item__author">{question.authorNickname}</span>
          <time dateTime={question.createdAt}>{formatDate(question.createdAt)}</time>
          {actions}
        </footer>
      </div>
    </article>
  );
}
