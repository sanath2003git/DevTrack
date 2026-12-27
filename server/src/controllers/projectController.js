import { matchedData } from 'express-validator'
import {
  archiveProject,
  createProject,
  getProjectById,
  listProjects,
  restoreProject,
  updateProject,
} from '../services/projectService.js'

const sendSuccess = (res, status, message, data) =>
  res.status(status).json({ success: true, message, data })

export const listProjectsHandler = async (req, res, next) => {
  try {
    const filters = matchedData(req, { locations: ['query'] })
    const projects = await listProjects(req.user.id, filters)
    return sendSuccess(res, 200, 'Projects retrieved successfully.', { projects })
  } catch (error) {
    return next(error)
  }
}

export const createProjectHandler = async (req, res, next) => {
  try {
    const payload = matchedData(req, { locations: ['body'] })
    const project = await createProject(req.user.id, payload)
    return sendSuccess(res, 201, 'Project created successfully.', { project })
  } catch (error) {
    return next(error)
  }
}

export const getProjectHandler = async (req, res, next) => {
  try {
    const { id } = matchedData(req, { locations: ['params'] })
    const project = await getProjectById(id, req.user.id)
    return sendSuccess(res, 200, 'Project retrieved successfully.', { project })
  } catch (error) {
    return next(error)
  }
}

export const updateProjectHandler = async (req, res, next) => {
  try {
    const { id } = matchedData(req, { locations: ['params'] })
    const payload = matchedData(req, { locations: ['body'] })
    const existingKeys = Object.keys(payload)

    if (
      existingKeys.length === 1 &&
      existingKeys[0] === 'status' &&
      payload.status === 'Archived'
    ) {
      const project = await archiveProject(id, req.user.id)
      return sendSuccess(res, 200, 'Project archived successfully.', { project })
    }

    if (
      existingKeys.length === 1 &&
      existingKeys[0] === 'status' &&
      payload.status !== 'Archived'
    ) {
      const current = await getProjectById(id, req.user.id)

      if (current.status === 'Archived') {
        const project = await restoreProject(id, req.user.id, payload.status)
        return sendSuccess(res, 200, 'Project restored successfully.', { project })
      }
    }

    const project = await updateProject(id, req.user.id, payload)
    return sendSuccess(res, 200, 'Project updated successfully.', { project })
  } catch (error) {
    return next(error)
  }
}

export const archiveProjectHandler = async (req, res, next) => {
  try {
    const { id } = matchedData(req, { locations: ['params'] })
    const project = await archiveProject(id, req.user.id)
    return sendSuccess(res, 200, 'Project archived successfully.', { project })
  } catch (error) {
    return next(error)
  }
}
