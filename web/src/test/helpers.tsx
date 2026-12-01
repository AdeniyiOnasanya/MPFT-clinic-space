import type { ReactElement } from 'react';

import {
    MemoryRouter,
    Route,
    Routes,
} from 'react-router';
import { vi } from 'vitest';

import { render } from '@testing-library/react';

import type { User } from '../api/types';
import {
    AuthContext,
    type AuthState,
} from '../auth/AuthContext';

export const RILEY: User = { id: 5, name: 'Riley Green', email: 'riley.green@example.nhs.uk', role: 'Requester' }
export const PAT: User = { id: 1, name: 'Pat Jones', email: 'pat.jones@example.nhs.uk', role: 'Admin' }

interface RenderOptions {
  user?: User | null
  /** The path pattern the page is mounted at, for pages that read a route parameter. */
  path?: string
  /** The address the test starts at. */
  at?: string
}

/** Renders a page inside a router with a signed-in user, without calling the real API for auth. */
export function renderPage(page: ReactElement, { user = RILEY, path = '/', at = '/' }: RenderOptions = {}) {
  const auth: AuthState = { user, loading: false, login: vi.fn(), logout: vi.fn() }
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[at]}>
        <Routes>
          <Route path={path} element={page} />
          <Route path="*" element={<p>Navigated to another page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

type Handler = (body: unknown) => { status?: number; body: unknown }

/**
 * Replaces fetch with a fake API. Keys are "METHOD /path", for example
 * "GET /api/locations/regions". Returns the list of calls made, for assertions.
 */
export function mockApi(routes: Record<string, Handler>) {
  const calls: { key: string; body: unknown }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const key = `${init?.method ?? 'GET'} ${url}`
      const body: unknown = init?.body ? JSON.parse(init.body as string) : undefined
      calls.push({ key, body })
      const handler = routes[key]
      if (!handler) throw new Error(`No fake API route for ${key}`)
      const result = handler(body)
      return new Response(JSON.stringify(result.body), {
        status: result.status ?? 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }),
  )
  return calls
}