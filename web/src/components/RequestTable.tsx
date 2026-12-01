import { Link } from 'react-router';

import type { RequestSummary } from '../api/types';
import {
    formatLocalShort,
    formatTimestampShort,
} from '../lib/format';
import { StatusTag } from './StatusTag';

interface RequestTableProps {
  caption: string
  rows: RequestSummary[]
  /** The admin list shows who made each request and when. */
  showRequester?: boolean
  actionLabel: string
  linkTo: (request: RequestSummary) => string
}

// On small screens each row becomes a stacked card and each cell shows its own label.
// The explicit roles keep the table meaning for screen readers when the layout changes.
const cell =
  'block px-4 py-1 sm:table-cell sm:py-3 sm:align-top ' +
  'before:block before:text-sm before:font-bold before:text-nhs-secondary before:content-[attr(data-label)] sm:before:hidden'
const head = 'px-4 py-3 text-left font-bold'

function DateCell({ label, value }: { label: string; value: string }) {
  const { date, time } = formatLocalShort(value)
  return (
    <td role="cell" data-label={label} className={`${cell} sm:whitespace-nowrap`}>
      {date}
      <span className="block text-base text-nhs-secondary">{time}</span>
    </td>
  )
}

export function RequestTable({ caption, rows, showRequester = false, actionLabel, linkTo }: RequestTableProps) {
  return (
    <table role="table" className="block w-full border border-nhs-border bg-white sm:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="hidden border-b-2 border-nhs-border sm:table-header-group">
        <tr role="row">
          <th role="columnheader" scope="col" className={head}>Reference</th>
          {showRequester && <th role="columnheader" scope="col" className={head}>Requester</th>}
          <th role="columnheader" scope="col" className={head}>Building</th>
          <th role="columnheader" scope="col" className={head}>Start</th>
          <th role="columnheader" scope="col" className={head}>End</th>
          <th role="columnheader" scope="col" className={head}>Status</th>
          {showRequester && <th role="columnheader" scope="col" className={head}>Submitted</th>}
          <th role="columnheader" scope="col" className={head}>
            <span className="sr-only">Action</span>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block sm:table-row-group">
        {rows.map((request) => (
          <tr role="row" key={request.id} className="block border-b border-nhs-border py-3 last:border-b-0 sm:table-row sm:py-0">
            <td role="cell" data-label="Reference" className={`${cell} font-bold sm:whitespace-nowrap`}>{request.reference}</td>
            {showRequester && <td role="cell" data-label="Requester" className={cell}>{request.requesterName}</td>}
            <td role="cell" data-label="Building" className={cell}>
              {request.building}
              <span className="block text-base text-nhs-secondary">{request.site}</span>
            </td>
            <DateCell label="Start" value={request.startAt} />
            <DateCell label="End" value={request.endAt} />
            <td role="cell" data-label="Status" className={cell}>
              <StatusTag status={request.status} />
            </td>
            {showRequester && (
              <td role="cell" data-label="Submitted" className={`${cell} sm:whitespace-nowrap`}>
                {formatTimestampShort(request.createdAt)}
              </td>
            )}
            <td role="cell" className="block px-4 py-1 sm:table-cell sm:py-3 sm:align-top">
              <Link to={linkTo(request)} className="inline-block py-1 font-bold">
                {actionLabel}
                <span className="sr-only"> request {request.reference}</span>
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}