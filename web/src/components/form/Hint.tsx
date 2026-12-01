import type { ReactNode } from 'react';

/** Grey help text shown under a label. Its id is `${id}-hint`. */
export function Hint({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={`${id}-hint`} className="mb-1 block text-nhs-secondary">
      {children}
    </span>
  )
}