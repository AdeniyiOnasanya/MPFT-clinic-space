import type { ReactNode } from 'react';

/** The red error message for one field. Its id is `${id}-error`. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={`${id}-error`} className="mb-1 block font-bold text-nhs-red">
      <span className="sr-only">Error: </span>
      {children}
    </span>
  )
}