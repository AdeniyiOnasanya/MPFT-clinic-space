import { Link } from 'react-router';

import { PageHeading } from '../components/PageHeading';

export function NotFoundPage() {
  return (
    <>
      <PageHeading>Page not found</PageHeading>
      <p className="mb-4">If you typed the web address, check it is correct.</p>
      <p>
        <Link to="/">Go to your home page</Link>
      </p>
    </>
  )
}