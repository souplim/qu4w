import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { Button, FormError, InputField, Spinner } from '~/shared/ui';
import { signUp } from '../api/authApi';
import {
  type FieldErrors,
  NICKNAME_RULE,
  PASSWORD_MIN,
  type SignUpInput,
  hasErrors,
  validateSignUp,
} from '../model/validation';

interface SignUpFormProps {
  /** 바로 로그인된 경우. 이메일 확인이 필요하면 폼이 스스로 안내 문구로 바뀐다. */
  onSignedIn: () => void;
}

export function SignUpForm({ onSignedIn }: SignUpFormProps) {
  const [input, setInput] = useState<SignUpInput>({ email: '', password: '', nickname: '', inviteCode: '' });
  const [errors, setErrors] = useState<FieldErrors<SignUpInput>>({});
  const mutation = useMutation({
    mutationFn: signUp,
    onSuccess: (result) => {
      if (!result.needsEmailConfirmation) onSignedIn();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateSignUp(input);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) mutation.mutate(input);
  }

  if (mutation.data?.needsEmailConfirmation === true) {
    return (
      <div className="flex flex-col gap-2 text-muted-foreground" role="status">
        <p className="text-xl font-bold text-foreground">메일함을 확인해 주세요</p>
        <p>
          <strong className="text-primary">{input.email}</strong> 로 가입 확인 링크를 보냈어요. 링크를 누르면 이 사이트로 돌아와
          로그인됩니다.
        </p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      <InputField
        label="초대 코드"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        value={input.inviteCode}
        error={errors.inviteCode ?? null}
        onChange={(event) => setInput({ ...input, inviteCode: event.target.value })}
      />
      <InputField
        label="닉네임"
        hint={`리뷰와 질문 옆에 보여요. ${NICKNAME_RULE.min}~${NICKNAME_RULE.max}자`}
        autoComplete="nickname"
        maxLength={NICKNAME_RULE.max}
        value={input.nickname}
        error={errors.nickname ?? null}
        onChange={(event) => setInput({ ...input, nickname: event.target.value })}
      />
      <InputField
        label="이메일"
        type="email"
        autoComplete="email"
        value={input.email}
        error={errors.email ?? null}
        onChange={(event) => setInput({ ...input, email: event.target.value })}
      />
      <InputField
        label="비밀번호"
        type="password"
        autoComplete="new-password"
        hint={`${PASSWORD_MIN}자 이상`}
        value={input.password}
        error={errors.password ?? null}
        onChange={(event) => setInput({ ...input, password: event.target.value })}
      />
      {mutation.isError && (
        <FormError>{mutation.error.message}</FormError>
      )}
      <Button type="submit" size="lg" className="mt-1 h-11" disabled={mutation.isPending}>
        {mutation.isPending && <Spinner aria-hidden="true" role="presentation" />}
        가입하기
      </Button>
    </form>
  );
}
