import axios from 'axios'
import api from './api.js'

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

export const isRequestCanceled = (error) =>
  axios.isCancel(error) || error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError'

const normalizeTaskError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  if (error?.isNormalizedTaskError) {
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
  normalized.isNormalizedTaskError = true
  return normalized
}

export const getTasks = async (filters = {}, options = {}) => {
  const params = {}

  for (const key of ['project', 'status', 'priority', 'overdue', 'search', 'sortBy', 'sortOrder']) {
    const value = filters[key]
    if (typeof value === 'string' && value.trim().length > 0) {
      params[key] = value.trim()
    }
  }

  try {
    const response = await api.get('/tasks', {
      params,
      signal: options.signal,
    })
    return response.data?.data?.tasks ?? []
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw normalizeTaskError(error, 'Unable to load tasks. Please try again.')
  }
}

export const getTaskById = async (taskId, options = {}) => {
  try {
    const response = await api.get(`/tasks/${taskId}`, {
      signal: options.signal,
    })
    return response.data?.data?.task ?? null
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw normalizeTaskError(error, 'Unable to load task details. Please try again.')
  }
}

export const createTask = async (payload) => {
  try {
    const response = await api.post('/tasks', payload)
    return {
      task: response.data?.data?.task ?? null,
      message: response.data?.message || 'Task created successfully.',
    }
  } catch (error) {
    throw normalizeTaskError(error, 'Unable to create task. Please try again.')
  }
}

export const updateTask = async (taskId, payload) => {
  try {
    const response = await api.put(`/tasks/${taskId}`, payload)
    return {
      task: response.data?.data?.task ?? null,
      message: response.data?.message || 'Task updated successfully.',
    }
  } catch (error) {
    throw normalizeTaskError(error, 'Unable to update task. Please try again.')
  }
}

export const updateTaskStatus = async (taskId, status) => {
  try {
    const response = await api.patch(`/tasks/${taskId}/status`, { status })
    return {
      task: response.data?.data?.task ?? null,
      message: response.data?.message || 'Task status updated successfully.',
    }
  } catch (error) {
    throw normalizeTaskError(error, 'Unable to update task status. Please try again.')
  }
}

export const deleteTask = async (taskId) => {
  try {
    const response = await api.delete(`/tasks/${taskId}`)
    return {
      deletedTaskId: response.data?.data?.deletedTaskId ?? taskId,
      message: response.data?.message || 'Task deleted successfully.',
    }
  } catch (error) {
    throw normalizeTaskError(error, 'Unable to delete task. Please try again.')
  }
}
