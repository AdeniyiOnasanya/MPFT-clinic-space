import type { ComponentProps } from 'react';

import { FieldError } from './FieldError';
import {
    controlClass,
    describedBy,
} from './fieldHelpers';
import { FormGroup } from './FormGroup';
import { Hint } from './Hint';

// ComponentProps includes `ref`, which React Hook Form's register() supplies.
interface SelectInputProps extends Omit<ComponentProps<'select'>, 'id'> {
  id: string
  label: string
  hint?: string
  error?: string
  placeholder: string
  options: { value: string; label: string }[]
}

export function SelectInput({ id, label, hint, error, placeholder, options, ...props }: SelectInputProps) {
  return (
    <FormGroup error={error}>
      <label htmlFor={id} className="mb-1 block font-bold">
        {label}
      </label>
      {hint && <Hint id={id}>{hint}</Hint>}
      {error && <FieldError id={id}>{error}</FieldError>}
      <select
        id={id}
        name={id}
        className={controlClass(Boolean(error))}
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormGroup>
  )
}