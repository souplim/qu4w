import type { Session } from '@supabase/supabase-js';
import { type ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '~/shared/api';
import type { Viewer } from './types';

const ViewerContext = createContext<Viewer | null>(null);

function toViewer(session: Session | null): Viewer {
  if (session === null) return { status: 'guest' };
  const nickname: unknown = session.user.user_metadata.nickname;
  return {
    status: 'member',
    id: session.user.id,
    // 가입할 때 넣은 값이다. 프로필 트리거도 같은 값을 쓰므로 profiles 를 다시 읽지 않는다.
    nickname: typeof nickname === 'string' && nickname !== '' ? nickname : '회원',
  };
}

/** Supabase 세션을 구독해 로그인 상태를 앱 전체에 나눈다. */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [viewer, setViewer] = useState<Viewer>({ status: 'loading' });

  useEffect(() => {
    // onAuthStateChange 는 구독 직후 INITIAL_SESSION 을 한 번 보내므로 getSession 을 따로 부르지 않는다.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setViewer(toViewer(session));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <ViewerContext.Provider value={viewer}>{children}</ViewerContext.Provider>;
}

export function useViewer(): Viewer {
  const viewer = useContext(ViewerContext);
  if (viewer === null) throw new Error('useViewer 는 ViewerProvider 안에서만 쓸 수 있습니다.');
  return viewer;
}

/** 로그인한 회원의 id. 비회원이거나 아직 확인 중이면 null. */
export function useViewerId(): string | null {
  const viewer = useViewer();
  return viewer.status === 'member' ? viewer.id : null;
}
