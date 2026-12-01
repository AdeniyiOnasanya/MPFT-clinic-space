import type { ReactNode } from 'react';

/** A green banner confirming that something worked. */
export function SuccessBanner({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="status" className="mb-6 border-4 border-nhs-green bg-white p-4">
      <p className="font-bold">{title}</p>
      {children}
    </div>
  )
}