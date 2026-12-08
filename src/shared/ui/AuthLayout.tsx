import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';
import { Page } from './Page';

interface AuthLayoutProps {
  title: string;
  lead?: string;
  /** 폼 아래, 반대쪽 화면(로그인 ↔ 가입)으로 가는 안내 */
  footer: ReactNode;
  children: ReactNode;
}

/** 로그인·가입 화면이 함께 쓰는 좁은 카드 레이아웃. */
export function AuthLayout({ title, lead, footer, children }: AuthLayoutProps) {
  return (
    <Page width="narrow" className="flex flex-col items-center pt-16">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>
            <h1 className="text-2xl font-bold">{title}</h1>
          </CardTitle>
          {lead !== undefined && <CardDescription>{lead}</CardDescription>}
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter className="text-sm text-muted-foreground [&_a]:font-semibold [&_a]:text-foreground [&_a]:underline-offset-4 [&_a:hover]:underline">
          <p>{footer}</p>
        </CardFooter>
      </Card>
    </Page>
  );
}
