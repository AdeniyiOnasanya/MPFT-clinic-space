import {
    Link,
    NavLink,
    Outlet,
    useNavigate,
} from 'react-router';

import { useAuth } from '../auth/AuthContext';

const wrap = 'mx-auto w-full max-w-6xl px-4'

function NavItem({ to, end, children }: { to: string; end?: boolean; children: string }) {
  return (
    <li>
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          `block py-3 font-bold no-underline ${isActive ? 'border-b-4 border-nhs-blue text-nhs-text' : 'border-b-4 border-transparent'}`
        }
      >
        {children}
      </NavLink>
    </li>
  )
}

/** The page frame: skip link, blue header, role-based navigation and the main content area. */
export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await logout()
    navigate('/sign-in')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:p-2">
        Skip to main content
      </a>

      <header className="bg-nhs-blue text-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4`}>
          <Link to="/" className="text-xl font-bold text-white no-underline hover:text-white hover:underline sm:text-2xl">
            MPFT Clinic Space
          </Link>
          {user && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base">
              <span>
                <span className="font-bold">{user.name}</span>
                <span className="ml-2 border border-white px-1.5 py-0.5 text-sm">
                  {user.role === 'Admin' ? 'Administrator' : 'Requester'}
                </span>
              </span>
              <button type="button" onClick={handleSignOut} className="min-h-11 cursor-pointer text-white underline hover:decoration-2">
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      {user && (
        <nav aria-label="Main" className="border-b border-nhs-border bg-white">
          <ul className={`${wrap} flex gap-6`}>
            {user.role === 'Admin' ? (
              <NavItem to="/admin/requests">All requests</NavItem>
            ) : (
              <>
                <NavItem to="/requests" end>
                  My requests
                </NavItem>
                <NavItem to="/requests/new">New request</NavItem>
              </>
            )}
          </ul>
        </nav>
      )}

      <main id="main" className={`${wrap} flex-1 py-8`}>
        <Outlet />
      </main>
    </div>
  )
}