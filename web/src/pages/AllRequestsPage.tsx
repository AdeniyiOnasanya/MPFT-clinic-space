import {
    type FormEvent,
    useState,
} from 'react';

import { api } from '../api/client';
import type {
    AdminListFilters,
    RequestStatus,
} from '../api/types';
import { Button } from '../components/Button';
import { ErrorMessage } from '../components/ErrorMessage';
import { controlClass } from '../components/form/fieldHelpers';
import { Loading } from '../components/Loading';
import { PageHeading } from '../components/PageHeading';
import { RequestTable } from '../components/RequestTable';
import { useAsync } from '../lib/useAsync';

const NO_FILTERS: AdminListFilters = { search: '', status: '', regionId: '', sort: 'submitted', dir: 'desc' }

const SORT_OPTIONS = [
  { value: 'submitted-desc', label: 'Submitted date (newest first)' },
  { value: 'submitted-asc', label: 'Submitted date (oldest first)' },
  { value: 'start-asc', label: 'Start (soonest first)' },
  { value: 'start-desc', label: 'Start (latest first)' },
]

export function AllRequestsPage() {
  // `draft` is what is in the filter controls; `applied` is what the list was last loaded with.
  const [draft, setDraft] = useState(NO_FILTERS)
  const [applied, setApplied] = useState(NO_FILTERS)
  const regions = useAsync(() => api.regions(), [])
  const { data: requests, error, loading } = useAsync(() => api.allRequests(applied), [applied])

  const filtered = applied.search !== '' || applied.status !== '' || applied.regionId !== ''

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setApplied(draft)
  }

  function clearFilters() {
    setDraft(NO_FILTERS)
    setApplied(NO_FILTERS)
  }

  return (
    <>
      <PageHeading>All requests</PageHeading>

      <form onSubmit={handleSubmit} role="search" aria-label="Filter requests" className="mb-6 border border-nhs-border bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="search" className="mb-1 block font-bold">Search</label>
            <input
              id="search"
              type="search"
              className={controlClass(false, 'max-w-none')}
              aria-describedby="search-hint"
              value={draft.search}
              onChange={(event) => setDraft({ ...draft, search: event.target.value })}
            />
            <span id="search-hint" className="mt-1 block text-base text-nhs-secondary">Reference or requester name</span>
          </div>
          <div>
            <label htmlFor="status" className="mb-1 block font-bold">Status</label>
            <select
              id="status"
              className={controlClass(false, 'max-w-none')}
              value={draft.status}
              onChange={(event) => setDraft({ ...draft, status: event.target.value as RequestStatus | '' })}
            >
              <option value="">All</option>
              <option value="Submitted">Submitted</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label htmlFor="region" className="mb-1 block font-bold">Region</label>
            <select
              id="region"
              className={controlClass(false, 'max-w-none')}
              value={draft.regionId}
              onChange={(event) => setDraft({ ...draft, regionId: event.target.value })}
            >
              <option value="">All regions</option>
              {(regions.data ?? []).map((region) => (
                <option key={region.id} value={region.id}>{region.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sort" className="mb-1 block font-bold">Sort by</label>
            <select
              id="sort"
              className={controlClass(false, 'max-w-none')}
              value={`${draft.sort}-${draft.dir}`}
              onChange={(event) => {
                const [sort, dir] = event.target.value.split('-') as [AdminListFilters['sort'], AdminListFilters['dir']]
                setDraft({ ...draft, sort, dir })
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Button type="submit">Apply filters</Button>
          {filtered && (
            <button type="button" onClick={clearFilters} className="min-h-11 cursor-pointer text-nhs-blue underline">
              Clear filters
            </button>
          )}
        </div>
      </form>

      {loading && <Loading />}
      {error && <ErrorMessage>{error.message}</ErrorMessage>}

      {requests && (
        <>
          <p role="status" className="mb-3 font-bold">
            {requests.length} {requests.length === 1 ? 'request' : 'requests'}
            {filtered ? ' match your filters' : ''}
          </p>
          {requests.length === 0 ? (
            <p className="border border-nhs-border bg-white p-6">
              {filtered
                ? 'No requests match your search. Try a different reference, name or filter.'
                : 'No requests have been submitted yet.'}
            </p>
          ) : (
            <RequestTable
              caption="All clinical space requests"
              rows={requests}
              showRequester
              actionLabel="Review"
              linkTo={(request) => `/admin/requests/${request.id}`}
            />
          )}
        </>
      )}
    </>
  )
}