import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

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

function PublicOnlyRoute() {
  const { isAuthenticated, isInitializing } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-dt-background px-4 text-dt-text-muted"
        role="status"
      >
        <div className="flex items-center gap-3 rounded-xl border border-dt-border bg-dt-surface px-6 py-4 text-sm">
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-dt-border border-t-dt-primary"
          />
          <span>Loading DevTrack...</span>
        </div>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={getSafeRedirectPath(location.state?.from)} replace />
  }

  return <Outlet />
}

export default PublicOnlyRoute
