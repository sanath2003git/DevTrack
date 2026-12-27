import axios from 'axios'

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete'])
const AUTH_EXCLUDED_UNAUTHORIZED_PATHS = new Set([
  '/auth/me',
  '/auth/login',
  '/auth/register',
  '/auth/logout',
  '/auth/csrf',
])

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
})

let csrfToken = null
let inFlightCsrfPromise = null
let unauthorizedHandler = null

const getNormalizedAuthPath = (url) => {
  if (typeof url !== 'string' || url.length === 0) {
    return ''
  }

  let pathname = url.split('?')[0].split('#')[0]

  try {
    if (/^https?:\/\//i.test(pathname)) {
      pathname = new URL(pathname).pathname
    }
  } catch {
    // Fall back to raw path segment normalization.
  }

  const normalized = pathname.replace(/\/+$/, '')
  return normalized.replace(/^\/api(?=\/)/i, '')
}

const isCsrfEndpoint = (url) => getNormalizedAuthPath(url) === '/auth/csrf'

const isExcludedFromUnauthorizedHandler = (url) =>
  AUTH_EXCLUDED_UNAUTHORIZED_PATHS.has(getNormalizedAuthPath(url))

const setHeader = (headers, name, value) => {
  if (!headers) {
    return { [name]: value }
  }

  if (typeof headers.set === 'function') {
    headers.set(name, value)
    return headers
  }

  return {
    ...headers,
    [name]: value,
  }
}

export const setCsrfToken = (token) => {
  csrfToken = typeof token === 'string' && token.length > 0 ? token : null
}

export const clearCsrfToken = () => {
  csrfToken = null
}

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === 'function' ? handler : null
}

export const ensureCsrfToken = async (forceRefresh = false) => {
  if (!forceRefresh && csrfToken) {
    return csrfToken
  }

  if (inFlightCsrfPromise) {
    return inFlightCsrfPromise
  }

  inFlightCsrfPromise = api
    .get('/auth/csrf')
    .then((response) => {
      const issuedToken = response.data?.data?.csrfToken
      setCsrfToken(issuedToken)
      return csrfToken
    })
    .finally(() => {
      inFlightCsrfPromise = null
    })

  return inFlightCsrfPromise
}

api.interceptors.request.use(async (config) => {
  const method = typeof config.method === 'string' ? config.method.toLowerCase() : 'get'

  if (!MUTATING_METHODS.has(method) || isCsrfEndpoint(config.url)) {
    return config
  }

  const token = csrfToken || (await ensureCsrfToken())

  if (token) {
    config.headers = setHeader(config.headers, 'X-CSRF-Token', token)
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status
    const method =
      typeof originalRequest?.method === 'string'
        ? originalRequest.method.toLowerCase()
        : ''
    const message = error.response?.data?.message

    if (
      originalRequest &&
      MUTATING_METHODS.has(method) &&
      status === 403 &&
      message === 'Invalid CSRF token.' &&
      !originalRequest._csrfRetried &&
      !isCsrfEndpoint(originalRequest.url)
    ) {
      originalRequest._csrfRetried = true
      clearCsrfToken()

      try {
        const refreshedToken = await ensureCsrfToken(true)
        if (refreshedToken) {
          originalRequest.headers = setHeader(
            originalRequest.headers,
            'X-CSRF-Token',
            refreshedToken,
          )
        }
        return api.request(originalRequest)
      } catch {
        return Promise.reject(error)
      }
    }

    if (
      status === 401 &&
      unauthorizedHandler &&
      !isExcludedFromUnauthorizedHandler(originalRequest?.url)
    ) {
      unauthorizedHandler(error)
    }

    return Promise.reject(error)
  },
)

export default api
