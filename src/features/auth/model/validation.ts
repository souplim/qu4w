import { type LengthRule, validateLength } from '~/shared/lib';

export interface SignUpInput {
  email: string;
  password: string;
  nickname: string;
  /** 회원에게만 공유되는 코드. 맞는지는 DB(check_sign_up · 가입 트리거)가 판단한다. */
  inviteCode: string;
}

export type SignInInput = Pick<SignUpInput, 'email' | 'password'>;

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** 닉네임 한도는 schema.sql 의 profiles check 와 같다. */
export const NICKNAME_RULE: LengthRule = { label: '닉네임', min: 2, max: 20 };
export const PASSWORD_MIN = 8;

// 형식만 대략 확인한다. 실제 주소인지는 Supabase 가 판단한다.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailError(email: string): string | undefined {
  if (email.trim() === '') return '이메일을 적어주세요.';
  if (!EMAIL_PATTERN.test(email.trim())) return '이메일 형식이 아니에요.';
  return undefined;
}

function compact<T>(errors: Record<keyof T, string | null | undefined>): FieldErrors<T> {
  return Object.fromEntries(
    Object.entries(errors).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  ) as FieldErrors<T>;
}

export function validateSignUp(input: SignUpInput): FieldErrors<SignUpInput> {
  return compact<SignUpInput>({
    email: emailError(input.email),
    password: input.password.length < PASSWORD_MIN ? `비밀번호는 ${PASSWORD_MIN}자 이상이어야 해요.` : undefined,
    nickname: validateLength(input.nickname, NICKNAME_RULE),
    inviteCode: input.inviteCode.trim() === '' ? '초대 코드를 적어주세요.' : undefined,
  });
}

export function validateSignIn(input: SignInInput): FieldErrors<SignInInput> {
  return compact<SignInInput>({
    email: input.email.trim() === '' ? '이메일을 적어주세요.' : undefined,
    password: input.password === '' ? '비밀번호를 적어주세요.' : undefined,
  });
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
