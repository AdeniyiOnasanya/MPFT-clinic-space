import { FieldError } from './FieldError';
import { describedBy } from './fieldHelpers';
import { FormGroup } from './FormGroup';

interface YesNoRadiosProps {
  /** Used for the radio group name and ids: `${name}-yes` and `${name}-no`. */
  name: string
  legend: string
  value: '' | 'yes' | 'no'
  error?: string
  onChange: (value: 'yes' | 'no') => void
}

export function YesNoRadios({ name, legend, value, error, onChange }: YesNoRadiosProps) {
  return (
    <FormGroup error={error}>
      <fieldset aria-describedby={describedBy(name, undefined, error)}>
        <legend className="mb-1 font-bold">{legend}</legend>
        {error && <FieldError id={name}>{error}</FieldError>}
        <div className="flex gap-6">
          {(['yes', 'no'] as const).map((option) => (
            <label key={option} htmlFor={`${name}-${option}`} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="radio"
                id={`${name}-${option}`}
                name={name}
                value={option}
                checked={value === option}
                onChange={() => onChange(option)}
                className="size-6 accent-nhs-text"
              />
              {option === 'yes' ? 'Yes' : 'No'}
            </label>
          ))}
        </div>
      </fieldset>
    </FormGroup>
  )
}