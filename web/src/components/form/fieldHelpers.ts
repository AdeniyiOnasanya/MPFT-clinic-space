const controlBase = 'block border-2 bg-white px-2 py-1.5 min-h-11 disabled:bg-nhs-page disabled:text-nhs-secondary'

export function controlClass(hasError: boolean, width = 'max-w-xl'): string {
  const size = width.startsWith('w-') ? width : `w-full ${width}`
  return `${controlBase} ${size} ${hasError ? 'border-nhs-red' : 'border-nhs-text'}`
}

export function describedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
}