import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/common/Icon.jsx'
import { useAuth } from '../hooks/useAuth.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const utf8Encoder = new TextEncoder()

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

function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {}
  const trimmedName = name.trim()
  const trimmedEmail = email.trim()

  if (trimmedName.length < 2 || trimmedName.length > 80) {
    errors.name = 'Name must be between 2 and 80 characters.'
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'A valid email address is required.'
  }

  if (password.length < 8 || password.length > 72) {
    errors.password = 'Password must be between 8 and 72 characters.'
  } else if (utf8Encoder.encode(password).length > 72) {
    errors.password = 'Password must not exceed 72 bytes.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

function RegisterPage() {
  const { authError, clearAuthError, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isSubmittingRef = useRef(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    const validationErrors = validateRegisterForm({
      name,
      email,
      password,
      confirmPassword,
    })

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
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      })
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
              Create your account
            </h1>
            <p className="text-xs text-dt-text-muted">
              Organize your development work in one workspace.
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
            <p>{displayedError}</p>
          </div>
        )}

        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="register-name"
            >
              Name
            </label>
            <input
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
              aria-invalid={Boolean(fieldErrors.name)}
              autoComplete="name"
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.name ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="register-name"
              name="name"
              onChange={(event) => {
                setName(event.target.value)
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }))
                }
              }}
              placeholder="Your name"
              required
              type="text"
              value={name}
            />
            {fieldErrors.name && (
              <p className="mt-1.5 text-xs text-dt-error" id="register-name-error">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="register-email"
            >
              Email
            </label>
            <input
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              aria-invalid={Boolean(fieldErrors.email)}
              autoComplete="email"
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.email ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="register-email"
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
              <p className="mt-1.5 text-xs text-dt-error" id="register-email-error">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="register-password"
            >
              Password
            </label>
            <input
              aria-describedby={
                fieldErrors.password ? 'register-password-error' : 'register-password-hint'
              }
              aria-invalid={Boolean(fieldErrors.password)}
              autoComplete="new-password"
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.password ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="register-password"
              name="password"
              onChange={(event) => {
                setPassword(event.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="Create a password"
              required
              type="password"
              value={password}
            />
            {fieldErrors.password ? (
              <p className="mt-1.5 text-xs text-dt-error" id="register-password-error">
                {fieldErrors.password}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-dt-text-muted" id="register-password-hint">
                Must be 8–72 characters (max 72 bytes).
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="register-confirm-password"
            >
              Confirm password
            </label>
            <input
              aria-describedby={
                fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined
              }
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              autoComplete="new-password"
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.confirmPassword ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="register-confirm-password"
              name="confirmPassword"
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                }
              }}
              placeholder="Re-enter your password"
              required
              type="password"
              value={confirmPassword}
            />
            {fieldErrors.confirmPassword && (
              <p
                className="mt-1.5 text-xs text-dt-error"
                id="register-confirm-password-error"
              >
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          <button
            className="w-full rounded-lg bg-dt-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-dt-text-muted">
          Already have an account?{' '}
          <Link
            className="font-medium text-dt-primary hover:text-dt-info hover:underline"
            to="/login"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}

export default RegisterPage
