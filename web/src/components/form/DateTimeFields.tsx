import {
    type RequestFormValues,
    TIME_OPTIONS,
} from '../../lib/requestForm';
import { FieldError } from './FieldError';
import {
    controlClass,
    describedBy,
} from './fieldHelpers';
import { FormGroup } from './FormGroup';
import { Hint } from './Hint';

interface DateTimeFieldsProps {
  /** "start" or "end": the prefix of the four values this group edits. */
  prefix: 'start' | 'end'
  legend: string
  values: RequestFormValues
  error?: string
  onChange: (patch: Partial<RequestFormValues>) => void
}

/** NHS date input (day, month, year) with a time dropdown beside it. */
export function DateTimeFields({ prefix, legend, values, error, onChange }: DateTimeFieldsProps) {
  const part = (name: 'Day' | 'Month' | 'Year' | 'Time') => `${prefix}${name}` as keyof RequestFormValues
  const dateInput = (name: 'Day' | 'Month' | 'Year', width: string) => (
    <div>
      <label htmlFor={part(name)} className="mb-1 block">
        {name}
      </label>
      <input
        id={part(name)}
        name={part(name)}
        type="text"
        inputMode="numeric"
        className={controlClass(Boolean(error), width)}
        value={values[part(name)] as string}
        onChange={(event) => onChange({ [part(name)]: event.target.value })}
      />
    </div>
  )

  return (
    <FormGroup error={error}>
      <fieldset aria-describedby={describedBy(prefix, 'hint', error)}>
        <legend className="mb-1 font-bold">{legend}</legend>
        <Hint id={prefix}>For example, 14 12 2026 and 9:00am</Hint>
        {error && <FieldError id={prefix}>{error}</FieldError>}
        <div className="flex flex-wrap gap-4">
          {dateInput('Day', 'w-16')}
          {dateInput('Month', 'w-16')}
          {dateInput('Year', 'w-24')}
          <div>
            <label htmlFor={part('Time')} className="mb-1 block">
              Time
            </label>
            <select
              id={part('Time')}
              name={part('Time')}
              className={controlClass(Boolean(error), 'w-32')}
              value={values[part('Time')] as string}
              onChange={(event) => onChange({ [part('Time')]: event.target.value })}
            >
              <option value="">Choose</option>
              {TIME_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>
    </FormGroup>
  )
}