/** 지금 화면을 보고 있는 사람. 로그인하지 않아도 읽기는 할 수 있다. */
export type Viewer =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'member'; id: string; nickname: string };

export type Member = Extract<Viewer, { status: 'member' }>;
