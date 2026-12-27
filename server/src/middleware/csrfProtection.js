import { randomBytes } from 'node:crypto'
import { doubleCsrf } from 'csrf-csrf'
import { AUTH_COOKIE_NAME, getBaseCookieOptions } from '../utils/authCookie.js'

const isProductionAtInit = process.env.NODE_ENV === 'production'

export const CSRF_COOKIE_NAME = isProductionAtInit
  ? '__Host-devtrack_csrf'
  : 'devtrack_csrf'
export const CSRF_SESSION_COOKIE_NAME = isProductionAtInit
  ? '__Host-devtrack_csrf_sid'
  : 'devtrack_csrf_sid'
export const CSRF_COOKIE_TTL_MS = 60 * 60 * 1000

const ANONYMOUS_SESSION_ID_PATTERN = /^[0-9a-f]{64}$/
const IGNORED_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

export const getCsrfCookieOptions = () =>
  getBaseCookieOptions(CSRF_COOKIE_TTL_MS)

const isValidAnonymousSessionId = (value) =>
  typeof value === 'string' && ANONYMOUS_SESSION_ID_PATTERN.test(value)

const getAuthTokenFromRequest = (req) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME]
  return typeof token === 'string' && token.length > 0 ? token : null
}

export const hasCsrfSessionIdentity = (req) =>
  getAuthTokenFromRequest(req) !== null ||
  isValidAnonymousSessionId(req.cookies?.[CSRF_SESSION_COOKIE_NAME])

export const ensureAnonymousCsrfSession = (req, res, { rotate = false } = {}) => {
  if (!req.cookies) {
    req.cookies = {}
  }

  const existingId = req.cookies[CSRF_SESSION_COOKIE_NAME]

  if (!rotate && isValidAnonymousSessionId(existingId)) {
    return existingId
  }

  const sessionId = randomBytes(32).toString('hex')
  res.cookie(CSRF_SESSION_COOKIE_NAME, sessionId, getCsrfCookieOptions())
  req.cookies[CSRF_SESSION_COOKIE_NAME] = sessionId
  return sessionId
}

export const clearAnonymousCsrfSession = (req, res) => {
  const { maxAge: _maxAge, ...cookieOptions } = getCsrfCookieOptions()
  res.clearCookie(CSRF_SESSION_COOKIE_NAME, cookieOptions)

  if (req.cookies) {
    delete req.cookies[CSRF_SESSION_COOKIE_NAME]
  }
}

const createInvalidCsrfError = () => {
  const error = new Error('Invalid CSRF token.')
  error.status = 403
  return error
}

const {
  generateCsrfToken,
  doubleCsrfProtection: rawDoubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => {
    const secret = process.env.CSRF_SECRET

    if (!secret) {
      throw new Error('CSRF_SECRET is not configured.')
    }

    if (process.env.JWT_SECRET && secret === process.env.JWT_SECRET) {
      throw new Error('CSRF_SECRET must be distinct from JWT_SECRET.')
    }

    return secret
  },
  getSessionIdentifier: (req) => {
    const authToken = getAuthTokenFromRequest(req)

    if (authToken !== null) {
      return `auth:${authToken}`
    }

    const anonymousSessionId = req.cookies?.[CSRF_SESSION_COOKIE_NAME]

    if (isValidAnonymousSessionId(anonymousSessionId)) {
      return `anon:${anonymousSessionId}`
    }

    throw createInvalidCsrfError()
  },
  cookieName: CSRF_COOKIE_NAME,
  cookieOptions: getCsrfCookieOptions(),
  errorConfig: {
    statusCode: 403,
    message: 'Invalid CSRF token.',
    code: 'EBADCSRFTOKEN',
  },
})

const doubleCsrfProtection = (req, res, next) => {
  if (!IGNORED_METHODS.has(req.method) && !hasCsrfSessionIdentity(req)) {
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token.',
    })
  }

  return rawDoubleCsrfProtection(req, res, next)
}

export { doubleCsrfProtection, generateCsrfToken }
