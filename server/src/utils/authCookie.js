export const AUTH_COOKIE_NAME = 'devtrack_token'
export const AUTH_COOKIE_PATH = '/'
export const AUTH_TOKEN_TTL_MS = 60 * 60 * 1000

const DURATION_UNITS_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
  w: 7 * 24 * 60 * 60 * 1000,
}

export const parseJwtExpiresInToMs = (value) => {
  if (value === undefined || value === null) {
    return AUTH_TOKEN_TTL_MS
  }

  if (typeof value !== 'string') {
    const error = new Error(
      'JWT_EXPIRES_IN must be a positive integer duration with unit s, m, h, d, or w.',
    )
    error.status = 500
    throw error
  }

  const raw = value.trim()

  if (raw.length === 0) {
    return AUTH_TOKEN_TTL_MS
  }

  const match = /^([1-9]\d*)(s|m|h|d|w)$/i.exec(raw)

  if (!match) {
    const error = new Error(
      'JWT_EXPIRES_IN must be a positive integer duration with unit s, m, h, d, or w.',
    )
    error.status = 500
    throw error
  }

  const amount = Number(match[1])
  const unitMs = DURATION_UNITS_MS[match[2].toLowerCase()]
  const totalMs = amount * unitMs

  if (!Number.isSafeInteger(amount) || !Number.isSafeInteger(totalMs)) {
    const error = new Error('JWT_EXPIRES_IN exceeds safe integer range.')
    error.status = 500
    throw error
  }

  return totalMs
}

export const getBaseCookieOptions = (maxAgeMs) => {
  const isProduction = process.env.NODE_ENV === 'production'
  const options = {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path: AUTH_COOKIE_PATH,
  }

  if (maxAgeMs !== undefined) {
    options.maxAge = maxAgeMs
  }

  return options
}

export const getAuthCookieOptions = () =>
  getBaseCookieOptions(parseJwtExpiresInToMs(process.env.JWT_EXPIRES_IN))

export const setAuthCookie = (req, res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions())

  if (!req.cookies) {
    req.cookies = {}
  }

  req.cookies[AUTH_COOKIE_NAME] = token
}

export const clearAuthCookie = (req, res) => {
  const { maxAge: _maxAge, ...cookieOptions } = getAuthCookieOptions()
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions)

  if (req.cookies) {
    delete req.cookies[AUTH_COOKIE_NAME]
  }
}
