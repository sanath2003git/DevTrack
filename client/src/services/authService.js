import api, {
  clearCsrfToken,
  ensureCsrfToken,
  setCsrfToken,
} from './api.js'

const NETWORK_ERROR_MESSAGE =
  'Unable to reach the server. Please check your connection and try again.'
const CSRF_ERROR_MESSAGE =
  'Your security session expired. Please refresh the page and try again.'

const mapFieldErrors = (errors) => {
  if (!Array.isArray(errors)) {
    return {}
  }

  return errors.reduce((acc, item) => {
    if (item && typeof item.field === 'string' && typeof item.message === 'string') {
      if (!acc[item.field]) {
        acc[item.field] = item.message
      }
    }
    return acc
  }, {})
}

export const normalizeAuthError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  if (error?.isNormalizedAuthError) {
    return error
  }

  const status = error?.response?.status ?? null
  const data = error?.response?.data ?? null
  const isNetworkError = !error?.response

  let message = fallbackMessage

  if (isNetworkError) {
    message = NETWORK_ERROR_MESSAGE
  } else if (status === 403 && data?.message === 'Invalid CSRF token.') {
    message = CSRF_ERROR_MESSAGE
  } else if (typeof data?.message === 'string' && data.message.trim().length > 0) {
    message = data.message
  }

  const normalized = new Error(message)
  normalized.status = status
  normalized.fieldErrors = mapFieldErrors(data?.errors)
  normalized.isNetworkError = isNetworkError
  normalized.isNormalizedAuthError = true
  return normalized
}

export const fetchCsrfToken = async (forceRefresh = false) => {
  try {
    return await ensureCsrfToken(forceRefresh)
  } catch (error) {
    throw normalizeAuthError(error, 'Unable to initialize security session.')
  }
}

export const getCurrentUserRequest = async () => {
  try {
    const response = await api.get('/auth/me')
    return response.data?.data?.user ?? null
  } catch (error) {
    throw normalizeAuthError(error, 'Unable to verify your session.')
  }
}

export const registerRequest = async ({ name, email, password }) => {
  try {
    const response = await api.post('/auth/register', { name, email, password })
    const payload = response.data?.data ?? {}
    if (payload.csrfToken) {
      setCsrfToken(payload.csrfToken)
    }
    return payload.user ?? null
  } catch (error) {
    throw normalizeAuthError(error, 'Unable to create your account. Please try again.')
  }
}

export const loginRequest = async ({ email, password }) => {
  try {
    const response = await api.post('/auth/login', { email, password })
    const payload = response.data?.data ?? {}
    if (payload.csrfToken) {
      setCsrfToken(payload.csrfToken)
    }
    return payload.user ?? null
  } catch (error) {
    throw normalizeAuthError(error, 'Unable to sign in. Please try again.')
  }
}

export const logoutRequest = async () => {
  try {
    const response = await api.post('/auth/logout')
    const payload = response.data?.data ?? {}
    if (payload.csrfToken) {
      setCsrfToken(payload.csrfToken)
    } else {
      clearCsrfToken()
    }
    return true
  } catch (error) {
    throw normalizeAuthError(error, 'Unable to sign out right now. Please try again.')
  }
}
