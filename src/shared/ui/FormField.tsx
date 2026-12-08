import { type ComponentProps, useId } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from './field';
import { Input } from './input';
import { Textarea } from './textarea';

interface FieldFrameProps {
  label: string;
  error?: string | null;
  hint?: string;
}

type InputFieldProps = FieldFrameProps & ComponentProps<'input'>;
type TextAreaFieldProps = FieldFrameProps & ComponentProps<'textarea'>;

function describedBy(id: string, error: string | null | undefined, hint: string | undefined): string | undefined {
  const ids = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

function FieldMessages({ id, error, hint }: { id: string; error?: string | null | undefined; hint?: string | undefined }) {
  return (
    <>
      {hint !== undefined && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      {error ? (
        <FieldError id={`${id}-error`} role="alert">
          {error}
        </FieldError>
      ) : null}
    </>
  );
}

/** 라벨·도움말·오류를 한 묶음으로 단 한 줄 입력. */
export function InputField({ label, error, hint, ...rest }: InputFieldProps) {
  const id = useId();
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        className="h-11"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...rest}
      />
      <FieldMessages id={id} error={error} hint={hint} />
    </Field>
  );
}

/** 라벨·도움말·오류를 한 묶음으로 단 여러 줄 입력. */
export function TextAreaField({ label, error, hint, ...rest }: TextAreaFieldProps) {
  const id = useId();
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        id={id}
        className="min-h-28 leading-relaxed"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...rest}
      />
      <FieldMessages id={id} error={error} hint={hint} />
    </Field>
  );
}
