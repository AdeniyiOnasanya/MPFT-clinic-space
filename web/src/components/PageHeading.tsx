import type { ReactNode } from 'react';

export function PageHeading({ caption, children }: { caption?: string; children: ReactNode }) {
  return (
    <h1 className="mb-6 text-3xl font-bold sm:text-4xl">
      {caption && <span className="block text-lg font-normal text-nhs-secondary">{caption}</span>}
      {children}
    </h1>
  )
}