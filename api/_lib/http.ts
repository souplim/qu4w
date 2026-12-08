/**
 * @vercel/node 를 의존성으로 들이지 않기 위해 실제로 쓰는 부분만 좁게 선언한다.
 * vite.config.ts 의 개발용 미들웨어도 이 모양만 흉내 낸다.
 */
export interface ApiRequest {
  readonly method?: string | undefined;
  readonly headers: Readonly<Record<string, string | string[] | undefined>>;
  readonly query: Readonly<Record<string, string | string[] | undefined>>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (key: string, value: string) => ApiResponse;
  json: (body: unknown) => void;
}

export function readEnv(name: string): string | null {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? null : value;
}

export function bearerToken(request: ApiRequest): string | null {
  const header = request.headers.authorization;
  if (typeof header !== 'string') return null;
  const match = /^Bearer (.+)$/.exec(header);
  return match?.[1] ?? null;
}
