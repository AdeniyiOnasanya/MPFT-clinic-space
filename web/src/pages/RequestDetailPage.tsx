import {
    Link,
    Navigate,
    useLocation,
    useParams,
} from 'react-router';

import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loading } from '../components/Loading';
import { PageHeading } from '../components/PageHeading';
import { RequestDetails } from '../components/RequestDetails';
import { StatusTag } from '../components/StatusTag';
import { SuccessBanner } from '../components/SuccessBanner';
import { useAsync } from '../lib/useAsync';
import { NotFoundPage } from './NotFoundPage';

export function RequestDetailPage() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const justSubmitted = (location.state as { justSubmitted?: boolean } | null)?.justSubmitted === true
  const isAdmin = user?.role === 'Admin'
  const { data: request, error, loading } = useAsync(() => api.request(id), [id])

  // Administrators use the review page, which has the accept and reject buttons.
  if (isAdmin) return <Navigate to={`/admin/requests/${id}`} replace />
  if (loading) return <Loading />
  if (error?.status === 404) return <NotFoundPage />
  if (error || !request) return <ErrorMessage>{error?.message}</ErrorMessage>

  return (
    <>
      <p className="mb-4">
        <Link to="/requests">Back to My requests</Link>
      </p>

      {justSubmitted && (
        <SuccessBanner title="Request submitted">
          <p>
            Your reference is <strong>{request.reference}</strong>. An administrator will review your request and you
            will get an email telling you their decision.
          </p>
        </SuccessBanner>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading caption="Request">{request.reference}</PageHeading>
        <StatusTag status={request.status} />
      </div>
      <RequestDetails request={request} />
    </>
  )
}