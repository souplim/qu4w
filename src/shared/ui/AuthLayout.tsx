import type { ReactNode } from 'react';
import './auth-layout.css';

interface AuthLayoutProps {
  title: string;
  lead?: string;
  /** 폼 아래, 반대쪽 화면(로그인 ↔ 가입)으로 가는 안내 */
  footer: ReactNode;
  children: ReactNode;
}

/** 로그인·가입 화면이 함께 쓰는 좁은 단 레이아웃. */
export function AuthLayout({ title, lead, footer, children }: AuthLayoutProps) {
  return (
    <main className="app-main auth-layout">
      <h1 className="auth-layout__title">{title}</h1>
      {lead !== undefined && <p className="auth-layout__lead">{lead}</p>}
      {children}
      <p className="auth-layout__switch">{footer}</p>
    </main>
  );
}
