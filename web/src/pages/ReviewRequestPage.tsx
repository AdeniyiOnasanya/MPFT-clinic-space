import { useState } from 'react';

import {
    Link,
    useParams,
} from 'react-router';

import {
    api,
    toApiError,
} from '../api/client';
import type { RequestDetail } from '../api/types';
import { Button } from '../components/Button';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loading } from '../components/Loading';
import { PageHeading } from '../components/PageHeading';
import { RequestDetails } from '../components/RequestDetails';
import { StatusTag } from '../components/StatusTag';
import { SuccessBanner } from '../components/SuccessBanner';
import { formatLocalDateTime } from '../lib/format';
import { useAsync } from '../lib/useAsync';
import { NotFoundPage } from './NotFoundPage';

type Decision = 'Accepted' | 'Rejected'

interface Outcome {
  decision: Decision
  emailSent: boolean
}

export function ReviewRequestPage() {
  const { id = '' } = useParams()
  const loaded = useAsync(() => api.request(id), [id])
  // After a decision the API returns the updated request, which replaces the loaded one.
  const [decided, setDecided] = useState<RequestDetail | null>(null)
  const [confirming, setConfirming] = useState<Decision | null>(null)
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const request = decided ?? loaded.data

  if (loaded.loading) return <Loading />
  if (loaded.error?.status === 404) return <NotFoundPage />
  if (loaded.error || !request) return <ErrorMessage>{loaded.error?.message}</ErrorMessage>

  async function confirm(decision: Decision) {
    setSaving(true)
    setActionError(null)
    try {
      const result = await api.decide(id, decision, decision === 'Rejected' ? reason : '')
      setDecided(result.request)
      setOutcome({ decision, emailSent: result.emailSent })
    } catch (error) {
      const apiError = toApiError(error)
      setActionError(apiError.message)
      // 409 means someone else decided it first, so show the latest version.
      if (apiError.status === 409) loaded.reload()
    } finally {
      setSaving(false)
      setConfirming(null)
      setReason('')
    }
  }

  if (confirming) {
    const verb = confirming === 'Accepted' ? 'accept' : 'reject'
    return (
      <div className="max-w-2xl">
        <PageHeading caption={`${request.reference} · ${request.requesterName}`}>
          Are you sure you want to {verb} this request?
        </PageHeading>
        <dl className="mb-6">
          <div className="border-b border-nhs-border py-3 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold">Building</dt>
            <dd className="sm:col-span-2">
              {request.building}, {request.site}
            </dd>
          </div>
          <div className="border-b border-nhs-border py-3 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold">Start</dt>
            <dd className="sm:col-span-2">{formatLocalDateTime(request.startAt)}</dd>
          </div>
          <div className="border-b border-nhs-border py-3 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold">End</dt>
            <dd className="sm:col-span-2">{formatLocalDateTime(request.endAt)}</dd>
          </div>
        </dl>
        <p className="mb-6 border-l-8 border-nhs-blue bg-white p-4">
          {request.requesterName} will be emailed at {request.requesterEmail} to tell them the request has been{' '}
          {confirming.toLowerCase()}. You cannot undo this.
        </p>

        {confirming === 'Rejected' && (
          <div className="mb-6">
            <label htmlFor="reason" className="mb-1 block font-bold">
              Reason for rejecting (optional)
            </label>
            <span id="reason-hint" className="mb-1 block text-nhs-secondary">
              This will be included in the email to {request.requesterName}
            </span>
            <textarea
              id="reason"
              rows={4}
              maxLength={500}
              aria-describedby="reason-hint"
              className="block w-full border-2 border-nhs-text bg-white px-2 py-1.5"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Button variant={confirming === 'Accepted' ? 'primary' : 'danger'} disabled={saving} onClick={() => confirm(confirming)}>
            {saving ? 'Saving…' : `Confirm and ${verb}`}
          </Button>
          <button
            type="button"
            className="min-h-11 cursor-pointer text-nhs-blue underline"
            disabled={saving}
            onClick={() => {
              setConfirming(null)
              setReason('')
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <p className="mb-4">
        <Link to="/admin/requests">Back to All requests</Link>
      </p>

      {actionError && <ErrorMessage>{actionError}</ErrorMessage>}

      {outcome && outcome.emailSent && (
        <SuccessBanner title={`Request ${outcome.decision.toLowerCase()}.`}>
          <p>An email has been sent to {request.requesterName}.</p>
        </SuccessBanner>
      )}
      {outcome && !outcome.emailSent && (
        <ErrorMessage title={`Request ${outcome.decision.toLowerCase()}, but the email was not sent`}>
          The decision has been saved. Contact {request.requesterName} at {request.requesterEmail} to tell them.
        </ErrorMessage>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading caption="Request">{request.reference}</PageHeading>
        <StatusTag status={request.status} />
      </div>

      <RequestDetails request={request} />

      {request.status === 'Submitted' && (
        <section className="border border-nhs-border bg-white p-4 sm:p-6">
          <h2 className="mb-2 text-2xl font-bold">Decision</h2>
          <p className="mb-4">
            Check the details above, then accept or reject this request. {request.requesterName} will get an email
            telling them your decision.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button onClick={() => setConfirming('Accepted')}>Accept request</Button>
            <Button variant="danger-outline" onClick={() => setConfirming('Rejected')}>
              Reject request
            </Button>
          </div>
        </section>
      )}
    </>
  )
}