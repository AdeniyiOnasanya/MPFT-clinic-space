import {
    Navigate,
    Outlet,
    useLocation,
} from 'react-router';

import type { Role } from '../api/types';
import { Loading } from '../components/Loading';
import { AccessDeniedPage } from '../pages/AccessDeniedPage';
import { useAuth } from './AuthContext';

/**
 * Guards a group of routes. Sends signed-out users to the sign-in page and
 * shows "access denied" when the user's role does not match.
 * The API enforces the same rules; this only decides what the user sees.
 */
export function RequireRole({ role }: { role?: Role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <AccessDeniedPage />
  return <Outlet />
}