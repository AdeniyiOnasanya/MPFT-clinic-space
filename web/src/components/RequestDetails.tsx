import type { ReactNode } from 'react';

import type { RequestDetail } from '../api/types';
import {
    formatLocalDateTime,
    formatTimestamp,
} from '../lib/format';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-2 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-nhs-border py-3 sm:grid sm:grid-cols-3 sm:gap-4">
      <dt className="font-bold">{label}</dt>
      <dd className="sm:col-span-2">{children}</dd>
    </div>
  )
}

/** The read-only summary of a request, shared by the requester and administrator pages. */
export function RequestDetails({ request }: { request: RequestDetail }) {
  return (
    <>
      <Section title="Requester">
        <dl>
          <Row label="Name">{request.requesterName}</Row>
          <Row label="Email address">{request.requesterEmail}</Row>
        </dl>
      </Section>

      <Section title="Budget">
        <dl>
          <Row label="Cost code">{request.costCode}</Row>
          <Row label="Budget holder">{request.budgetHolderName}</Row>
          <Row label="Budget holder email address">{request.budgetHolderEmail}</Row>
        </dl>
      </Section>

      <Section title="Location">
        <dl>
          <Row label="Region">{request.region}</Row>
          <Row label="Site">{request.site}</Row>
          <Row label="Building">{request.building}</Row>
        </dl>
      </Section>

      <Section title="Date and time">
        <dl>
          <Row label="Start">{formatLocalDateTime(request.startAt)}</Row>
          <Row label="End">{formatLocalDateTime(request.endAt)}</Row>
        </dl>
      </Section>

      <Section title="Additional requirements">
        <dl>
          <Row label="Sink needed">{request.sinkRequired ? 'Yes' : 'No'}</Row>
          <Row label="Clinical couch needed">{request.couchRequired ? 'Yes' : 'No'}</Row>
          <Row label="Other requirements">{request.additionalRequirements || 'None'}</Row>
        </dl>
      </Section>

      <Section title="Activity">
        <ol>
          <li className="border-b border-nhs-border py-3">
            <span className="font-bold">Submitted by {request.requesterName}</span>
            <span className="block text-nhs-secondary">{formatTimestamp(request.createdAt)}</span>
          </li>
          {request.status !== 'Submitted' && request.decidedAt && (
            <li className="border-b border-nhs-border py-3">
              <span className="font-bold">
                {request.status} by {request.decidedByName}
              </span>
              <span className="block text-nhs-secondary">{formatTimestamp(request.decidedAt)}</span>
              {request.decisionReason && <span className="block">Reason: {request.decisionReason}</span>}
            </li>
          )}
        </ol>
      </Section>
    </>
  )
}