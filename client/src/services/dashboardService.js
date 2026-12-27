import axios from 'axios'
import api from './api.js'

const NETWORK_ERROR_MESSAGE =
  'Unable to reach the server. Please check your connection and try again.'

export const isRequestCanceled = (error) =>
  axios.isCancel(error) || error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError'

const normalizeDashboardError = (
  error,
  fallbackMessage = 'Unable to load dashboard statistics. Please try again.',
) => {
  if (error?.isNormalizedDashboardError) {
    return error
  }

  const status = error?.response?.status ?? null
  const data = error?.response?.data ?? null
  const isNetworkError = !error?.response

  let message = fallbackMessage

  if (isNetworkError) {
    message = NETWORK_ERROR_MESSAGE
  } else if (typeof data?.message === 'string' && data.message.trim().length > 0) {
    message = data.message
  }

  const normalized = new Error(message)
  normalized.status = status
  normalized.isNetworkError = isNetworkError
  normalized.isNormalizedDashboardError = true
  return normalized
}

export const getDashboardStats = async (options = {}) => {
  try {
    const response = await api.get('/dashboard/stats', {
      signal: options.signal,
    })
    return response.data?.data ?? null
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw normalizeDashboardError(error)
  }
}
