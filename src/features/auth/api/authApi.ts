import { supabase } from '~/shared/api';
import { authErrorMessage } from '../model/authError';
import { signUpCheckError } from '../model/signUpCheck';
import type { SignInInput, SignUpInput } from '../model/validation';

function fail(error: { code?: string | undefined; message: string }): never {
  console.error('[auth]', error.code ?? 'no-code', error.message);
  throw new Error(authErrorMessage(error.code));
}

/**
 * 초대 코드와 닉네임을 가입 전에 확인한다. 방문자는 profiles 를 읽을 수 없으므로 DB 함수에 묻는다.
 * 코드가 틀리면 닉네임이 있는지는 알려 주지 않는다.
 */
async function checkSignUp(input: SignUpInput): Promise<void> {
  const { data, error } = await supabase.rpc('check_sign_up', {
    invite_code: input.inviteCode.trim(),
    nickname: input.nickname.trim(),
  });
  if (error !== null) fail(error);
  const message = signUpCheckError(data);
  if (message !== null) throw new Error(message);
}

export interface SignUpResult {
  /** 이메일 확인이 켜져 있으면 세션 없이 끝난다. 메일함을 보라고 안내해야 한다. */
  needsEmailConfirmation: boolean;
}

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  await checkSignUp(input);
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // 가입 트리거가 invite_code 를 확인한 뒤 지우고, nickname 으로 profiles 행을 만든다.
      data: { nickname: input.nickname.trim(), invite_code: input.inviteCode.trim() },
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
