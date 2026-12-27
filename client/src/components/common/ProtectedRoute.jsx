import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

function ProtectedRoute() {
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
          <span>Checking your session...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
