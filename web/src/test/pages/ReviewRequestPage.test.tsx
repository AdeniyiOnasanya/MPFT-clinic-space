import {
    describe,
    expect,
    it,
} from 'vitest';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { RequestDetail } from '../../api/types';
import { ReviewRequestPage } from '../../pages/ReviewRequestPage';
import {
    mockApi,
    PAT,
    renderPage,
} from '../helpers';

const SUBMITTED: RequestDetail = {
  id: 1,
  reference: 'CS-000001',
  status: 'Submitted',
  requesterName: 'Riley Green',
  requesterEmail: 'riley.green@example.nhs.uk',
  costCode: 'CC-48213',
  budgetHolderName: 'Jordan Clarke',
  budgetHolderEmail: 'jordan.clarke@example.nhs.uk',
  region: 'Staffordshire',
  site: 'Stafford Community Health Hub',
  building: 'Alder House',
  startAt: '2026-12-14T09:00:00',
  endAt: '2026-12-14T12:30:00',
  sinkRequired: true,
  couchRequired: true,
  additionalRequirements: null,
  createdAt: '2026-11-30T10:42:00Z',
  updatedAt: '2026-11-30T10:42:00Z',
  decidedByName: null,
  decidedAt: null,
  decisionReason: null,
}

function decided(status: 'Accepted' | 'Rejected', reason: string | null = null): RequestDetail {
  return { ...SUBMITTED, status, decidedByName: 'Pat Jones', decidedAt: '2026-11-30T14:36:00Z', decisionReason: reason }
}

const options = { user: PAT, path: '/admin/requests/:id', at: '/admin/requests/1' }

describe('ReviewRequestPage', () => {
  it('accepts a request after a confirmation step', async () => {
    const calls = mockApi({
      'GET /api/requests/1': () => ({ body: SUBMITTED }),
      'POST /api/admin/requests/1/decision': () => ({ body: { request: decided('Accepted'), emailSent: true } }),
    })
    const user = userEvent.setup()
    renderPage(<ReviewRequestPage />, options)

    await user.click(await screen.findByRole('button', { name: 'Accept request' }))
    expect(screen.getByRole('heading', { name: /Are you sure you want to accept this request/ })).toBeInTheDocument()
    expect(calls.some((call) => call.key.startsWith('POST'))).toBe(false)

    await user.click(screen.getByRole('button', { name: 'Confirm and accept' }))

    expect(await screen.findByText('Request accepted.')).toBeInTheDocument()
    expect(screen.getByText('An email has been sent to Riley Green.')).toBeInTheDocument()
    expect(screen.getByText('Accepted by Pat Jones')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Accept request' })).not.toBeInTheDocument()
    expect(calls.at(-1)?.body).toEqual({ status: 'Accepted', reason: '' })
  })

  it('sends the reason when rejecting', async () => {
    const calls = mockApi({
      'GET /api/requests/1': () => ({ body: SUBMITTED }),
      'POST /api/admin/requests/1/decision': () => ({
        body: { request: decided('Rejected', 'Closed for maintenance.'), emailSent: true },
      }),
    })
    const user = userEvent.setup()
    renderPage(<ReviewRequestPage />, options)

    await user.click(await screen.findByRole('button', { name: 'Reject request' }))
    await user.type(screen.getByLabelText('Reason for rejecting (optional)'), 'Closed for maintenance.')
    await user.click(screen.getByRole('button', { name: 'Confirm and reject' }))

    expect(await screen.findByText('Request rejected.')).toBeInTheDocument()
    expect(screen.getByText('Reason: Closed for maintenance.')).toBeInTheDocument()
    expect(calls.at(-1)?.body).toEqual({ status: 'Rejected', reason: 'Closed for maintenance.' })
  })

  it('cancelling the confirmation makes no change', async () => {
    const calls = mockApi({ 'GET /api/requests/1': () => ({ body: SUBMITTED }) })
    const user = userEvent.setup()
    renderPage(<ReviewRequestPage />, options)

    await user.click(await screen.findByRole('button', { name: 'Reject request' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByRole('button', { name: 'Accept request' })).toBeInTheDocument()
    expect(calls).toHaveLength(1)
  })

  it('warns the administrator when the decision is saved but the email fails', async () => {
    mockApi({
      'GET /api/requests/1': () => ({ body: SUBMITTED }),
      'POST /api/admin/requests/1/decision': () => ({ body: { request: decided('Accepted'), emailSent: false } }),
    })
    const user = userEvent.setup()
    renderPage(<ReviewRequestPage />, options)

    await user.click(await screen.findByRole('button', { name: 'Accept request' }))
    await user.click(screen.getByRole('button', { name: 'Confirm and accept' }))

    expect(await screen.findByText('Request accepted, but the email was not sent')).toBeInTheDocument()
  })

  it('does not offer a decision on a request that is already decided', async () => {
    mockApi({ 'GET /api/requests/1': () => ({ body: decided('Accepted') }) })
    renderPage(<ReviewRequestPage />, options)

    expect(await screen.findByText('Accepted by Pat Jones')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Accept request' })).not.toBeInTheDocument()
  })
})