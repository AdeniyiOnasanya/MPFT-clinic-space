import {
    type Control,
    useController,
} from 'react-hook-form';

import {
    DATE_PART_LENGTH,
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

type DatePart = 'Day' | 'Month' | 'Year'

interface DateBoxProps {
  /** The form field this box edits, for example "startDay". */
  name: `${'start' | 'end'}${DatePart}`
  part: DatePart
  width: string
  control: Control<RequestFormValues>
  hasError: boolean
}

/** One of the three number boxes. Only digits are kept, up to the length of that part. */
function DateBox({ name, part, width, control, hasError }: DateBoxProps) {
  const { field } = useController({ control, name })
  return (
    <div>
      <label htmlFor={name} className="mb-1 block">
        {part}
      </label>
      <input
        id={name}
        name={name}
        ref={field.ref}
        type="text"
        inputMode="numeric"
        maxLength={DATE_PART_LENGTH[part]}
        className={controlClass(hasError, width)}
        value={field.value}
        onBlur={field.onBlur}
        // Letters and symbols are removed before the value reaches the form.
        onChange={(event) => field.onChange(event.target.value.replace(/\D/g, '').slice(0, DATE_PART_LENGTH[part]))}
      />
    </div>
  )
}

interface DateTimeFieldsProps {
  /** "start" or "end": the prefix of the four form fields this group edits. */
  prefix: 'start' | 'end'
  legend: string
  control: Control<RequestFormValues>
  error?: string
}

/** NHS date input (day, month, year) with a time dropdown beside it. */
export function DateTimeFields({ prefix, legend, control, error }: DateTimeFieldsProps) {
  const time = useController({ control, name: `${prefix}Time` })
  const hasError = Boolean(error)

  return (
    <FormGroup error={error}>
      <fieldset aria-describedby={describedBy(prefix, 'hint', error)}>
        <legend className="mb-1 font-bold">{legend}</legend>
        <Hint id={prefix}>For example, 14 12 2026 and 9:00am</Hint>
        {error && <FieldError id={prefix}>{error}</FieldError>}
        <div className="flex flex-wrap gap-4">
          <DateBox name={`${prefix}Day`} part="Day" width="w-16" control={control} hasError={hasError} />
          <DateBox name={`${prefix}Month`} part="Month" width="w-16" control={control} hasError={hasError} />
          <DateBox name={`${prefix}Year`} part="Year" width="w-24" control={control} hasError={hasError} />
          <div>
            <label htmlFor={`${prefix}Time`} className="mb-1 block">
              Time
            </label>
            <select
              id={`${prefix}Time`}
              name={`${prefix}Time`}
              ref={time.field.ref}
              className={controlClass(hasError, 'w-32')}
              value={time.field.value}
              onBlur={time.field.onBlur}
              onChange={time.field.onChange}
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