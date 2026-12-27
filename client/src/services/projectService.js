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

const normalizeProjectError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  if (error?.isNormalizedProjectError) {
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
  normalized.isNormalizedProjectError = true
  return normalized
}

export const getProjects = async ({ status, search } = {}, options = {}) => {
  const params = {}

  if (typeof status === 'string' && status.trim().length > 0) {
    params.status = status.trim()
  }

  if (typeof search === 'string' && search.trim().length > 0) {
    params.search = search.trim()
  }

  try {
    const response = await api.get('/projects', {
      params,
      signal: options.signal,
    })
    return response.data?.data?.projects ?? []
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw normalizeProjectError(error, 'Unable to load projects. Please try again.')
  }
}

export const getProjectById = async (projectId, options = {}) => {
  try {
    const response = await api.get(`/projects/${projectId}`, {
      signal: options.signal,
    })
    return response.data?.data?.project ?? null
  } catch (error) {
    if (isRequestCanceled(error)) {
      throw error
    }
    throw normalizeProjectError(error, 'Unable to load project details. Please try again.')
  }
}

export const createProject = async (payload) => {
  try {
    const response = await api.post('/projects', payload)
    return {
      project: response.data?.data?.project ?? null,
      message: response.data?.message || 'Project created successfully.',
    }
  } catch (error) {
    throw normalizeProjectError(error, 'Unable to create project. Please try again.')
  }
}

export const updateProject = async (projectId, payload) => {
  try {
    const response = await api.put(`/projects/${projectId}`, payload)
    return {
      project: response.data?.data?.project ?? null,
      message: response.data?.message || 'Project updated successfully.',
    }
  } catch (error) {
    throw normalizeProjectError(error, 'Unable to update project. Please try again.')
  }
}

export const archiveProject = async (projectId) => {
  try {
    const response = await api.delete(`/projects/${projectId}`)
    return {
      project: response.data?.data?.project ?? null,
      message: response.data?.message || 'Project archived successfully.',
    }
  } catch (error) {
    throw normalizeProjectError(error, 'Unable to archive project. Please try again.')
  }
}

export const restoreProject = async (projectId) => {
  try {
    const response = await api.put(`/projects/${projectId}`, { status: 'Active' })
    return {
      project: response.data?.data?.project ?? null,
      message: response.data?.message || 'Project restored successfully.',
    }
  } catch (error) {
    throw normalizeProjectError(error, 'Unable to restore project. Please try again.')
  }
}
