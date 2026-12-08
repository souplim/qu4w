import { supabase } from '~/shared/api';
import { unwrap } from '~/shared/lib';
import { authErrorMessage } from '../model/authError';
import type { SignInInput, SignUpInput } from '../model/validation';

function fail(error: { code?: string | undefined; message: string }): never {
  console.error('[auth]', error.code ?? 'no-code', error.message);
  throw new Error(authErrorMessage(error.code));
}

export async function isNicknameTaken(nickname: string): Promise<boolean> {
  const result = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('nickname', nickname.trim());
  if (result.error !== null) unwrap(result, '닉네임 확인');
  return (result.count ?? 0) > 0;
}

export interface SignUpResult {
  /** 이메일 확인이 켜져 있으면 세션 없이 끝난다. 메일함을 보라고 안내해야 한다. */
  needsEmailConfirmation: boolean;
}

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  if (await isNicknameTaken(input.nickname)) {
    throw new Error('이미 쓰고 있는 닉네임이에요.');
  }
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // 프로필 트리거(handle_new_user)가 이 값으로 profiles 행을 만든다.
      data: { nickname: input.nickname.trim() },
      emailRedirectTo: window.location.origin,
    },
  });
  if (error !== null) fail(error);
  return { needsEmailConfirmation: data.session === null };
}

export async function signIn(input: SignInInput): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  });
  if (error !== null) fail(error);
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error !== null) fail(error);
}
