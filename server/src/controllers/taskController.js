import { matchedData } from 'express-validator'
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService.js'

const sendSuccess = (res, status, message, data) =>
  res.status(status).json({ success: true, message, data })

export const listTasksHandler = async (req, res, next) => {
  try {
    const filters = matchedData(req, { locations: ['query'] })
    const tasks = await listTasks(req.user.id, filters)
    return sendSuccess(res, 200, 'Tasks retrieved successfully.', { tasks })
  } catch (error) {
    return next(error)
  }
}

export const createTaskHandler = async (req, res, next) => {
  try {
    const payload = matchedData(req, { locations: ['body'] })
    const task = await createTask(req.user.id, payload)
    return sendSuccess(res, 201, 'Task created successfully.', { task })
  } catch (error) {
    return next(error)
  }
}

export const getTaskHandler = async (req, res, next) => {
  try {
    const { id } = matchedData(req, { locations: ['params'] })
    const task = await getTaskById(id, req.user.id)
    return sendSuccess(res, 200, 'Task retrieved successfully.', { task })
  } catch (error) {
    return next(error)
  }
}

export const updateTaskHandler = async (req, res, next) => {
  try {
    const { id } = matchedData(req, { locations: ['params'] })
    const payload = matchedData(req, { locations: ['body'] })
    const task = await updateTask(id, req.user.id, payload)
    return sendSuccess(res, 200, 'Task updated successfully.', { task })
  } catch (error) {
    return next(error)
  }
}

export const updateTaskStatusHandler = async (req, res, next) => {
  try {
    const { id } = matchedData(req, { locations: ['params'] })
    const { status } = matchedData(req, { locations: ['body'] })
    const task = await updateTaskStatus(id, req.user.id, status)
    return sendSuccess(res, 200, 'Task status updated successfully.', { task })
  } catch (error) {
    return next(error)
  }
}

export const deleteTaskHandler = async (req, res, next) => {
  try {
    const { id } = matchedData(req, { locations: ['params'] })
    const result = await deleteTask(id, req.user.id)
    return sendSuccess(res, 200, 'Task deleted successfully.', result)
  } catch (error) {
    return next(error)
  }
}
