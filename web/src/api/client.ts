import type {
    AdminListFilters,
    CreateRequestBody,
    DecisionResult,
    LocationOption,
    RequestDetail,
    RequestSummary,
    User,
} from './types';

/** An error response from the API, in the "problem details" shape. */
export class ApiError extends Error {
  readonly status: number
  /** Field errors from a 400 response, keyed by field name in camelCase. */
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function camelCaseKeys(errors: unknown): Record<string, string[]> {
  if (!errors || typeof errors !== 'object') return {}
  return Object.fromEntries(
    Object.entries(errors as Record<string, string[]>).map(([key, messages]) => [
      key.charAt(0).toLowerCase() + key.slice(1),
      messages,
    ]),
  )
}

async function send<T>(method: 'GET' | 'POST', url: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'The service could not be reached. Check your connection and try again.')
  }

  if (response.status === 204) return undefined as T

  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const problem = (data ?? {}) as { title?: string; detail?: string; errors?: unknown }
    throw new ApiError(
      response.status,
      problem.title ?? 'Sorry, there is a problem with the service. Try again later.',
      camelCaseKeys(problem.errors),
    )
  }
  return data as T
}

export const api = {
  me: () => send<User>('GET', '/api/auth/me'),
  login: (email: string, password: string) => send<User>('POST', '/api/auth/login', { email, password }),
  logout: () => send<void>('POST', '/api/auth/logout'),

  regions: () => send<LocationOption[]>('GET', '/api/locations/regions'),
  sites: (regionId: string) => send<LocationOption[]>('GET', `/api/locations/regions/${regionId}/sites`),
  buildings: (siteId: string) => send<LocationOption[]>('GET', `/api/locations/sites/${siteId}/buildings`),

  createRequest: (body: CreateRequestBody) => send<RequestDetail>('POST', '/api/requests', body),
  myRequests: () => send<RequestSummary[]>('GET', '/api/requests/mine'),
  request: (id: string) => send<RequestDetail>('GET', `/api/requests/${id}`),

  allRequests: (filters: AdminListFilters) => {
    const query = new URLSearchParams({ sort: filters.sort, dir: filters.dir })
    if (filters.search.trim()) query.set('search', filters.search.trim())
    if (filters.status) query.set('status', filters.status)
    if (filters.regionId) query.set('regionId', filters.regionId)
    return send<RequestSummary[]>('GET', `/api/admin/requests?${query}`)
  },
  decide: (id: string, status: 'Accepted' | 'Rejected', reason: string) =>
    send<DecisionResult>('POST', `/api/admin/requests/${id}/decision`, { status, reason }),
}

/** Turns anything thrown into an ApiError, so pages only handle one error type. */
export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError
    ? error
    : new ApiError(0, 'Sorry, there is a problem with the service. Try again later.')
}