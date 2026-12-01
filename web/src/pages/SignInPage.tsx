import { useState } from 'react';

import { useForm } from 'react-hook-form';
import {
    Navigate,
    useLocation,
    useNavigate,
} from 'react-router';

import { zodResolver } from '@hookform/resolvers/zod';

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
import {
    signInSchema,
    type SignInValues,
} from '../lib/signInForm';

export function SignInPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [focusKey, setFocusKey] = useState(0)
  const { register, handleSubmit, setError, formState } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
    shouldFocusError: false,
  })
  const { errors, isSubmitting } = formState

  // Someone who is already signed in has no reason to be here.
  if (user && !isSubmitting) return <Navigate to={homePath(user)} replace />

  async function signIn(values: SignInValues) {
    try {
      const signedIn = await login(values.email, values.password)
      // Go back to the page they first asked for (for example a link from an email), or their home page.
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/sign-in' ? from : homePath(signedIn), { replace: true })
    } catch (error) {
      const apiError = toApiError(error)
      setError('email', {
        type: 'server',
        message: apiError.status === 401 ? 'Email address or password is incorrect' : apiError.message,
      })
      setFocusKey((key) => key + 1)
    }
  }

  const summary: SummaryError[] = []
  if (errors.email?.message) summary.push({ inputId: 'email', text: errors.email.message })
  if (errors.password?.message) summary.push({ inputId: 'password', text: errors.password.message })

  return (
    <div className="max-w-xl">
      <ErrorSummary errors={summary} focusKey={focusKey} />
      <PageHeading>Sign in</PageHeading>
      <p className="mb-6">Sign in with your NHS email address to request clinical space or review requests.</p>
      <form onSubmit={handleSubmit(signIn, () => setFocusKey((key) => key + 1))} noValidate>
        <TextInput
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          spellCheck={false}
          error={errors.email?.message}
          {...register('email')}
        />
        <TextInput
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  )
}