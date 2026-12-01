import {
    useEffect,
    useRef,
} from 'react';

export interface SummaryError {
  inputId: string
  text: string
}

export function ErrorSummary({ errors, focusKey }: { errors: SummaryError[]; focusKey: number }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (focusKey > 0) ref.current?.focus()
  }, [focusKey])

  if (errors.length === 0) return null

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      aria-labelledby="error-summary-title"
      className="mb-8 border-4 border-nhs-red bg-white p-4 sm:p-6"
    >
      <h2 id="error-summary-title" className="mb-3 text-2xl font-bold">
        There is a problem
      </h2>
      <ul className="space-y-1">
        {errors.map((error) => (
          <li key={error.inputId}>
            <a
              href={`#${error.inputId}`}
              className="font-bold text-nhs-red hover:text-nhs-red"
              onClick={(event) => {
                event.preventDefault()
                document.getElementById(error.inputId)?.focus()
              }}
            >
              {error.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}