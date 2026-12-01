import type { ReactNode } from 'react';

/** The red left border and spacing shared by every form group. */
export function FormGroup({ error, children }: { error?: string; children: ReactNode }) {
  return <div className={`mb-6 ${error ? 'border-l-4 border-nhs-red pl-4' : ''}`}>{children}</div>
}