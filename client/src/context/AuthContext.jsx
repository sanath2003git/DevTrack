import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../hooks/useAuth.js'
import { clearCsrfToken, setUnauthorizedHandler } from '../services/api.js'
import {
  fetchCsrfToken,
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../services/authService.js'

const SESSION_CHECK_ERROR =
  'Unable to reach the server to verify your session. Please check your connection and try again.'
const SESSION_EXPIRED_ERROR = 'Your session has expired. Please sign in again.'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const [authError, setAuthError] = useState(null)

  const clearAuthError = useCallback(() => {
    setAuthError(null)
  }, [])

  const refreshSession = useCallback(async () => {
    try {
      const currentUser = await getCurrentUserRequest()
      setUser(currentUser)
      setAuthError(null)
      await fetchCsrfToken().catch(() => {})
      return { ok: true, user: currentUser }
    } catch (error) {
      if (error.status === 401) {
        setUser(null)
        setAuthError(null)
        await fetchCsrfToken().catch(() => {})
        return { ok: true, user: null }
      }

      const message = error.isNetworkError ? SESSION_CHECK_ERROR : error.message
      setAuthError(message)
      return { ok: false, user: null, message }
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function initializeAuth() {
      let currentUser = null
      let nextError = null

      try {
        currentUser = await getCurrentUserRequest()
      } catch (error) {
        if (error.status !== 401) {
          nextError = error.isNetworkError ? SESSION_CHECK_ERROR : error.message
        }
      }

      try {
        await fetchCsrfToken()
      } catch {
        // CSRF initialization errors are retried lazily when a mutation runs.
      }

      if (!cancelled) {
        setUser(currentUser)
        setAuthError(nextError)
        setIsInitializing(false)
      }
    }

    initializeAuth()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearCsrfToken()
      setUser(null)
      setAuthError(SESSION_EXPIRED_ERROR)
    })

    return () => {
      setUnauthorizedHandler(null)
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const authenticatedUser = await loginRequest(credentials)
    setUser(authenticatedUser)
    setAuthError(null)
    return authenticatedUser
  }, [])

  const register = useCallback(async (details) => {
    const registeredUser = await registerRequest(details)
    setUser(registeredUser)
    setAuthError(null)
    return registeredUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
      setUser(null)
      setAuthError(null)
      return { ok: true, cleared: true }
    } catch (error) {
      if (error.status === 401) {
        clearCsrfToken()
        setUser(null)
        setAuthError(null)
        fetchCsrfToken(true).catch(() => {})
        return { ok: true, cleared: true }
      }

      try {
        const reconciledUser = await getCurrentUserRequest()
        setUser(reconciledUser)
        return {
          ok: false,
          cleared: false,
          message: 'Unable to sign out right now. You are still signed in — please try again.',
        }
      } catch (reconcileError) {
        if (reconcileError.status === 401) {
          clearCsrfToken()
          setUser(null)
          setAuthError('Your session ended, but sign-out confirmation failed.')
          fetchCsrfToken(true).catch(() => {})
          return {
            ok: true,
            cleared: true,
            message: 'Your session ended, but sign-out confirmation failed.',
          }
        }

        return {
          ok: false,
          cleared: false,
          message:
            'Could not reach the server to confirm sign out. Please check your connection and try again.',
        }
      }
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      authError,
      login,
      register,
      logout,
      refreshSession,
      clearAuthError,
    }),
    [user, isInitializing, authError, login, register, logout, refreshSession, clearAuthError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
