import {
    useEffect,
    useState,
} from 'react';

import {
    ApiError,
    toApiError,
} from '../api/client';

interface Settled<T> {
  key: string
  data: T | null
  error: ApiError | null
}

/**
 * Runs an API call when the page loads and again whenever a value in `deps` changes.
 * `deps` must be plain values (text, numbers or simple objects), because they are
 * compared by their JSON text. While a call is in progress `loading` is true and
 * `data` is null, so a page never shows results that belong to an earlier selection.
 */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [version, setVersion] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const key = JSON.stringify([...deps, version])

  useEffect(() => {
    let cancelled = false
    load()
      .then((data) => {
        if (!cancelled) setSettled({ key, data, error: null })
      })
      .catch((error: unknown) => {
        if (!cancelled) setSettled({ key, data: null, error: toApiError(error) })
      })
    // Ignore the result if the inputs changed before the call finished.
    return () => {
      cancelled = true
    }
    // `load` is a new function on every render; `key` is what decides when to reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const current = settled?.key === key ? settled : null
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current === null,
    reload: () => setVersion((v) => v + 1),
  }
}