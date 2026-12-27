import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/common/Icon.jsx'
import { useAuth } from '../hooks/useAuth.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getSafeRedirectPath(from) {
  const pathname = from?.pathname

  if (
    typeof pathname !== 'string' ||
    !pathname.startsWith('/') ||
    pathname.startsWith('//') ||
    pathname === '/login' ||
    pathname === '/register'
  ) {
    return '/'
  }

  const search = typeof from?.search === 'string' ? from.search : ''
  const hash = typeof from?.hash === 'string' ? from.hash : ''
  return `${pathname}${search}${hash}`
}

function validateLoginForm({ email, password }) {
  const errors = {}
  const trimmedEmail = email.trim()

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  }

  return errors
}

function LoginPage() {
  const { authError, clearAuthError, login, refreshSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isSubmittingRef = useRef(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRetryingSession, setIsRetryingSession] = useState(false)

  async function handleRetryConnection() {
    if (isRetryingSession) {
      return
    }

    setIsRetryingSession(true)
    setFormError(null)
    try {
      await refreshSession()
    } finally {
      setIsRetryingSession(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    const validationErrors = validateLoginForm({ email, password })
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setFormError('Please fix the highlighted fields and try again.')
      return
    }

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setFieldErrors({})
    setFormError(null)
    clearAuthError()

    try {
      await login({ email: email.trim(), password })
      navigate(getSafeRedirectPath(location.state?.from), { replace: true })
    } catch (error) {
      setFieldErrors(error.fieldErrors || {})
      setFormError(error.message)
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  const displayedError = formError || authError

  return (
    <main className="flex min-h-screen items-center justify-center bg-dt-background px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-dt-border bg-dt-surface p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div
            aria-hidden="true"
            className="grid h-10 w-10 place-items-center rounded-lg bg-dt-primary text-white"
          >
            <Icon name="command" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-dt-text-main">
              Sign in to DevTrack
            </h1>
            <p className="text-xs text-dt-text-muted">
              Access your projects, tasks, and deadlines.
            </p>
          </div>
        </div>

        {displayedError && (
          <div
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-dt-error/40 bg-dt-error/10 p-3 text-sm text-dt-text-main"
            role="alert"
            aria-live="polite"
          >
            <Icon
              name="alertCircle"
              size={18}
              className="mt-0.5 shrink-0 text-dt-error"
            />
            <div className="min-w-0 flex-1">
              <p>{displayedError}</p>
              {!formError && authError && (
                <button
                  className="mt-2 text-xs font-medium text-dt-info underline hover:text-dt-text-main disabled:opacity-60"
                  disabled={isRetryingSession}
                  onClick={handleRetryConnection}
                  type="button"
                >
                  {isRetryingSession ? 'Retrying...' : 'Retry connection'}
                </button>
              )}
            </div>
          </div>
        )}

        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="login-email"
            >
              Email
            </label>
            <input
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              aria-invalid={Boolean(fieldErrors.email)}
              autoComplete="email"
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.email ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="login-email"
              name="email"
              onChange={(event) => {
                setEmail(event.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }))
                }
              }}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-dt-error" id="login-email-error">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="login-password"
            >
              Password
            </label>
            <input
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              aria-invalid={Boolean(fieldErrors.password)}
              autoComplete="current-password"
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.password ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="login-password"
              name="password"
              onChange={(event) => {
                setPassword(event.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="Enter your password"
              required
              type="password"
              value={password}
            />
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs text-dt-error" id="login-password-error">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <button
            className="w-full rounded-lg bg-dt-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-dt-text-muted">
          New to DevTrack?{' '}
          <Link
            className="font-medium text-dt-primary hover:text-dt-info hover:underline"
            to="/register"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  )
}

export default LoginPage
