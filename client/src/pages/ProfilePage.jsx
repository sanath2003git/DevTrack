import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/common/Icon.jsx'
import { useAuth } from '../hooks/useAuth.js'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

function formatDate(value) {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

function getInitials(name) {
  if (typeof name !== 'string' || !name.trim()) {
    return 'DT'
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function ProfilePage() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState(null)

  async function handleLogout() {
    if (isLoggingOut) {
      return
    }

    setIsLoggingOut(true)
    setLogoutError(null)

    try {
      const result = await logout()
      if (result.cleared) {
        navigate('/login', { replace: true })
      } else {
        setLogoutError(result.message)
      }
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-dt-border bg-dt-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-dt-primary/30 bg-dt-primary/15 text-lg font-semibold text-dt-info"
            >
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-dt-text-main">
                {user?.name || 'Authenticated user'}
              </h2>
              <p className="truncate text-sm text-dt-text-muted">
                {user?.email || '—'}
              </p>
            </div>
          </div>

          <button
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoggingOut}
            onClick={handleLogout}
            type="button"
          >
            <Icon name="logOut" size={16} />
            <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </div>

        {logoutError && (
          <div
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-dt-error/40 bg-dt-error/10 p-3 text-sm text-dt-text-main"
            role="alert"
            aria-live="polite"
          >
            <Icon
              name="alertCircle"
              size={18}
              className="mt-0.5 shrink-0 text-dt-error"
            />
            <p>{logoutError}</p>
          </div>
        )}
      </section>

      <section
        aria-label="Account details"
        className="rounded-xl border border-dt-border bg-dt-surface p-6"
      >
        <h3 className="text-base font-semibold text-dt-text-main">
          Account details
        </h3>
        <p className="mt-1 text-xs text-dt-text-muted">
          Read-only account information retrieved from your authenticated session.
        </p>

        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Full name</dt>
            <dd className="mt-1 text-sm text-dt-text-main">{user?.name || '—'}</dd>
          </div>
          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Email address</dt>
            <dd className="mt-1 break-all text-sm text-dt-text-main">
              {user?.email || '—'}
            </dd>
          </div>
          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Member since</dt>
            <dd className="mt-1 text-sm text-dt-text-main">
              {formatDate(user?.createdAt)}
            </dd>
          </div>
          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Last updated</dt>
            <dd className="mt-1 text-sm text-dt-text-main">
              {formatDate(user?.updatedAt)}
            </dd>
          </div>
        </dl>

        <p className="mt-5 text-xs text-dt-text-disabled">
          Profile editing and password changes are not part of the initial release.
        </p>
      </section>
    </div>
  )
}

export default ProfilePage
