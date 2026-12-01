import type { ReactNode } from 'react';

/** A red-bordered message for errors that are not tied to one form field. */
export function ErrorMessage({ title = 'There is a problem', children }: { title?: string; children: ReactNode }) {
  return (
    <div role="alert" className="mb-6 border-4 border-nhs-red bg-white p-4">
      <h2 className="mb-2 text-xl font-bold">{title}</h2>
      <div>{children}</div>
    </div>
  )
}