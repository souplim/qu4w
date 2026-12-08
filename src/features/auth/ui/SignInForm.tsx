import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { Button, FormError, InputField, Spinner } from '~/shared/ui';
import { signIn } from '../api/authApi';
import { type FieldErrors, type SignInInput, hasErrors, validateSignIn } from '../model/validation';

interface SignInFormProps {
  onSuccess: () => void;
}

export function SignInForm({ onSuccess }: SignInFormProps) {
  const [input, setInput] = useState<SignInInput>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<SignInInput>>({});
  const mutation = useMutation({ mutationFn: signIn, onSuccess });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateSignIn(input);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) mutation.mutate(input);
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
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
        autoComplete="current-password"
        value={input.password}
        error={errors.password ?? null}
        onChange={(event) => setInput({ ...input, password: event.target.value })}
      />
      {mutation.isError && (
        <FormError>{mutation.error.message}</FormError>
      )}
      <Button type="submit" size="lg" className="mt-1 h-11" disabled={mutation.isPending}>
        {mutation.isPending && <Spinner aria-hidden="true" role="presentation" />}
        로그인
      </Button>
    </form>
  );
}
