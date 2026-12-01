import { Link } from 'react-router';

import { PageHeading } from '../components/PageHeading';

export function AccessDeniedPage() {
  return (
    <>
      <PageHeading>You do not have permission to view this page</PageHeading>
      <p className="mb-4">Your account does not have access to this part of MPFT Clinic Space.</p>
      <p>
        <Link to="/">Go to your home page</Link>
      </p>
    </>
  )
}