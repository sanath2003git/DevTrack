import { matchedData } from 'express-validator'
import {
  clearAnonymousCsrfSession,
  ensureAnonymousCsrfSession,
  generateCsrfToken,
  getCsrfCookieOptions,
} from '../middleware/csrfProtection.js'
import {
  getCurrentUser,
  invalidateUserSession,
  loginUser,
  registerUser,
} from '../services/authService.js'
import {
  AUTH_COOKIE_NAME,
  clearAuthCookie,
  setAuthCookie,
} from '../utils/authCookie.js'

const sendSuccess = (res, status, message, data) =>
  res.status(status).json({ success: true, message, data })

const issueSession = (req, res, session, status, message) => {
  setAuthCookie(req, res, session.token)
  clearAnonymousCsrfSession(req, res)
  const csrfToken = generateCsrfToken(req, res, {
    overwrite: true,
    cookieOptions: getCsrfCookieOptions(),
  })

  return sendSuccess(res, status, message, {
    user: session.user,
    csrfToken,
  })
}

export const getCsrfToken = (req, res) => {
  if (!req.cookies?.[AUTH_COOKIE_NAME]) {
    ensureAnonymousCsrfSession(req, res)
  }

  const csrfToken = generateCsrfToken(req, res, {
    cookieOptions: getCsrfCookieOptions(),
  })
  return sendSuccess(res, 200, 'CSRF token issued.', { csrfToken })
}

export const register = async (req, res, next) => {
  try {
    const payload = matchedData(req, { locations: ['body'] })
    const session = await registerUser(payload)
    return issueSession(req, res, session, 201, 'Account registered successfully.')
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    return next(error)
  }
}

export const login = async (req, res, next) => {
  try {
    const payload = matchedData(req, { locations: ['body'] })
    const session = await loginUser(payload)

    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    return issueSession(req, res, session, 200, 'Logged in successfully.')
  } catch (error) {
    return next(error)
  }
}

export const logout = async (req, res, next) => {
  try {
    await invalidateUserSession(req.user.id)
    clearAuthCookie(req, res)
    ensureAnonymousCsrfSession(req, res, { rotate: true })
    const csrfToken = generateCsrfToken(req, res, {
      overwrite: true,
      cookieOptions: getCsrfCookieOptions(),
    })

    return sendSuccess(res, 200, 'Logged out successfully.', { csrfToken })
  } catch (error) {
    return next(error)
  }
}

export const currentUser = (req, res) =>
  sendSuccess(res, 200, 'Current user retrieved successfully.', {
    user: getCurrentUser(req.user),
  })
