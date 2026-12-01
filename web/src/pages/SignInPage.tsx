import {
    type FormEvent,
    useState,
} from 'react';

import {
    Navigate,
    useLocation,
    useNavigate,
} from 'react-router';

import { toApiError } from '../api/client';
import {
    homePath,
    useAuth,
} from '../auth/AuthContext';
import { Button } from '../components/Button';
import {
    ErrorSummary,
    type SummaryError,
} from '../components/form/ErrorSummary';
import { TextInput } from '../components/form/TextInput';
import { PageHeading } from '../components/PageHeading';

export function SignInPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [focusKey, setFocusKey] = useState(0)
  const [busy, setBusy] = useState(false)

  // Someone who is already signed in has no reason to be here.
  if (user && !busy) return <Navigate to={homePath(user)} replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found: typeof errors = {}
    if (!email.trim()) found.email = 'Enter your email address'
    if (!password) found.password = 'Enter your password'
    setErrors(found)
    setFocusKey((key) => key + 1)
    if (found.email || found.password) return

    setBusy(true)
    try {
      const signedIn = await login(email.trim(), password)
      // Go back to the page they first asked for (for example a link from an email), or their home page.
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/sign-in' ? from : homePath(signedIn), { replace: true })
    } catch (error) {
      const apiError = toApiError(error)
      setErrors({
        email: apiError.status === 401 ? 'Email address or password is incorrect' : apiError.message,
      })
      setFocusKey((key) => key + 1)
    } finally {
      setBusy(false)
    }
  }

  const summary: SummaryError[] = []
  if (errors.email) summary.push({ inputId: 'email', text: errors.email })
  if (errors.password) summary.push({ inputId: 'password', text: errors.password })

  return (
    <div className="max-w-xl">
      <ErrorSummary errors={summary} focusKey={focusKey} />
      <PageHeading>Sign in</PageHeading>
      <p className="mb-6">Sign in with your NHS email address to request clinical space or review requests.</p>
      <form onSubmit={handleSubmit} noValidate>
        <TextInput
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          spellCheck={false}
          value={email}
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextInput
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          width="max-w-sm"
          value={password}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  )
}