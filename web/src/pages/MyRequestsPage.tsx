import { Link } from 'react-router';

import { api } from '../api/client';
import { ButtonLink } from '../components/ButtonLink';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loading } from '../components/Loading';
import { PageHeading } from '../components/PageHeading';
import { RequestTable } from '../components/RequestTable';
import { useAsync } from '../lib/useAsync';

export function MyRequestsPage() {
  const { data: requests, error, loading } = useAsync(() => api.myRequests(), [])

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading>My requests</PageHeading>
        <ButtonLink to="/requests/new">New request</ButtonLink>
      </div>

      {loading && <Loading />}
      {error && <ErrorMessage>{error.message}</ErrorMessage>}

      {requests && requests.length === 0 && (
        <div className="border border-nhs-border bg-white p-6">
          <h2 className="mb-2 text-xl font-bold">You have not made any requests yet.</h2>
          <p className="mb-4">When you request clinical space, it will appear here with its status.</p>
          <Link to="/requests/new">Request clinical space</Link>
        </div>
      )}

      {requests && requests.length > 0 && (
        <>
          <RequestTable
            caption="Your clinical space requests, newest first"
            rows={requests}
            actionLabel="View"
            linkTo={(request) => `/requests/${request.id}`}
          />
          <p className="mt-3 text-base text-nhs-secondary">
            Showing {requests.length} {requests.length === 1 ? 'request' : 'requests'}, newest first
          </p>
        </>
      )}
    </>
  )
}