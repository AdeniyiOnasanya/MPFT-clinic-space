import {
    Navigate,
    Route,
    Routes,
} from 'react-router';

import {
    homePath,
    useAuth,
} from './auth/AuthContext';
import { RequireRole } from './auth/RequireRole';
import { Layout } from './components/Layout';
import { Loading } from './components/Loading';
import { AllRequestsPage } from './pages/AllRequestsPage';
import { MyRequestsPage } from './pages/MyRequestsPage';
import { NewRequestPage } from './pages/NewRequestPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RequestDetailPage } from './pages/RequestDetailPage';
import { ReviewRequestPage } from './pages/ReviewRequestPage';
import { SignInPage } from './pages/SignInPage';

/** Sends "/" to the right first page for the signed-in user's role. */
function Home() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  return <Navigate to={user ? homePath(user) : '/sign-in'} replace />
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="sign-in" element={<SignInPage />} />

        <Route element={<RequireRole role="Requester" />}>
          <Route path="requests" element={<MyRequestsPage />} />
          <Route path="requests/new" element={<NewRequestPage />} />
        </Route>

        <Route element={<RequireRole />}>
          <Route path="requests/:id" element={<RequestDetailPage />} />
        </Route>

        <Route element={<RequireRole role="Admin" />}>
          <Route path="admin/requests" element={<AllRequestsPage />} />
          <Route path="admin/requests/:id" element={<ReviewRequestPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}