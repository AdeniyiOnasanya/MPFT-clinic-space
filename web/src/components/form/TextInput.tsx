import type { InputHTMLAttributes } from 'react';

import { FieldError } from './FieldError';
import {
    controlClass,
    describedBy,
} from './fieldHelpers';
import { FormGroup } from './FormGroup';
import { Hint } from './Hint';

interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string
  label: string
  hint?: string
  error?: string
  width?: string
}

export function TextInput({ id, label, hint, error, width, ...props }: TextInputProps) {
  return (
    <FormGroup error={error}>
      <label htmlFor={id} className="mb-1 block font-bold">
        {label}
      </label>
      {hint && <Hint id={id}>{hint}</Hint>}
      {error && <FieldError id={id}>{error}</FieldError>}
      <input
        id={id}
        name={id}
        className={controlClass(Boolean(error), width)}
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        {...props}
      />
    </FormGroup>
  )
}