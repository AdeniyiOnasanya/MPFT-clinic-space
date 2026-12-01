import type { RequestStatus } from '../api/types';

const styles: Record<RequestStatus, string> = {
  Submitted: 'bg-[#dbe8f5] text-[#003d78] border-[#003d78]',
  Accepted: 'bg-[#dcefe3] text-[#00552a] border-[#00552a]',
  Rejected: 'bg-[#f7d7d4] text-[#8a1a12] border-[#8a1a12]',
}

/** Shows a request status. The word is always shown, so meaning never depends on colour alone. */
export function StatusTag({ status }: { status: RequestStatus }) {
  return (
    <strong className={`inline-block border px-2 py-0.5 text-base font-bold ${styles[status]}`}>
      <span className="sr-only">Status: </span>
      {status}
    </strong>
  )
}