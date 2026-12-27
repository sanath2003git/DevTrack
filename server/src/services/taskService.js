import Project from '../models/Project.js'
import Task from '../models/Task.js'
import { canAccessProject, isProjectOwner } from '../utils/permissions.js'

const USER_POPULATE_FIELDS = 'name email'
const PROJECT_POPULATE_FIELDS = 'name status'
const EDITABLE_TASK_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate']
const SORT_FIELD_MAP = Object.freeze({
  createdAt: 'createdAt',
  dueDate: 'dueDate',
  updatedAt: 'updatedAt',
})

const createHttpError = (status, message) => {
  const error = new Error(message)
  error.status = status
  return error
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const getStartOfTodayUtc = () => {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

const computeIsOverdue = (task, startOfTodayUtc = getStartOfTodayUtc()) => {
  if (!task.dueDate || task.status === 'Completed') {
    return false
  }

  return new Date(task.dueDate) < startOfTodayUtc
}

const toIdString = (value) => {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value === 'string') {
    return value
  }

  if (typeof value === 'object' && value._id !== undefined && value._id !== null) {
    return value._id.toString()
  }

  return typeof value.toString === 'function' ? value.toString() : null
}

const toUserSummary = (user) => {
  if (!user) {
    return null
  }

  if (typeof user === 'object' && user._id) {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    }
  }

  return { id: user.toString() }
}

const toProjectSummary = (project) => {
  if (!project) {
    return null
  }

  if (typeof project === 'object' && project._id) {
    return {
      id: project._id.toString(),
      name: project.name,
      status: project.status,
    }
  }

  return { id: project.toString() }
}

const toTaskDto = (task, startOfTodayUtc = getStartOfTodayUtc()) => ({
  id: task._id.toString(),
  title: task.title,
  description: task.description ?? '',
  project: toProjectSummary(task.project),
  createdBy: toUserSummary(task.createdBy),
  assignedTo: null,
  status: task.status || 'Todo',
  priority: task.priority || 'Medium',
  dueDate: task.dueDate ?? null,
  isOverdue: computeIsOverdue(task, startOfTodayUtc),
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
})

const populateTaskReferences = (task) =>
  task.populate([
    { path: 'project', select: PROJECT_POPULATE_FIELDS },
    { path: 'createdBy', select: USER_POPULATE_FIELDS },
  ])

const normalizeDueDateValue = (value) => {
  if (value === null || value === '') {
    return undefined
  }

  return new Date(value.trim())
}

const findAccessibleProjectOrThrow = async (projectId, userId) => {
  const project = await Project.findById(projectId)

  if (!project) {
    throw createHttpError(404, 'Project not found.')
  }

  if (!canAccessProject(project, userId)) {
    throw createHttpError(403, 'You do not have permission to access this project.')
  }

  return project
}

const assertProjectNotArchived = (project) => {
  if (project.status === 'Archived') {
    throw createHttpError(
      409,
      'Cannot modify tasks in an archived project. Restore the project first.',
    )
  }
}

const findAccessibleTaskWithProjectOrThrow = async (taskId, userId) => {
  const task = await Task.findById(taskId)

  if (!task) {
    throw createHttpError(404, 'Task not found.')
  }

  const project = await Project.findById(task.project)

  if (!project) {
    throw createHttpError(404, 'Parent project not found.')
  }

  if (!canAccessProject(project, userId)) {
    throw createHttpError(403, 'You do not have permission to access this task.')
  }

  return { task, project }
}

const formatSingleTask = async (task) => {
  await populateTaskReferences(task)
  return toTaskDto(task)
}

export const createTask = async (userId, payload) => {
  const project = await findAccessibleProjectOrThrow(payload.project, userId)
  assertProjectNotArchived(project)

  const taskData = {
    title: payload.title,
    project: project._id,
    createdBy: userId,
    status: payload.status || 'Todo',
    priority: payload.priority || 'Medium',
  }

  if (payload.description !== undefined && payload.description !== null) {
    taskData.description = payload.description
  }

  if (payload.dueDate !== undefined) {
    const dueDate = normalizeDueDateValue(payload.dueDate)
    if (dueDate) {
      taskData.dueDate = dueDate
    }
  }

  const task = await Task.create(taskData)
  return formatSingleTask(task)
}

export const listTasks = async (userId, filters = {}) => {
  const query = {}

  if (filters.project) {
    const project = await findAccessibleProjectOrThrow(filters.project, userId)
    query.project = project._id
  } else {
    const accessibleProjects = await Project.find({
      $or: [{ owner: userId }, { members: userId }],
    }).select('_id')

    if (accessibleProjects.length === 0) {
      return []
    }

    query.project = { $in: accessibleProjects.map((project) => project._id) }
  }

  if (filters.status) {
    query.status = filters.status
  }

  if (filters.priority) {
    query.priority = filters.priority
  }

  if (filters.search) {
    query.title = { $regex: escapeRegExp(filters.search), $options: 'i' }
  }

  const startOfTodayUtc = getStartOfTodayUtc()

  if (filters.overdue === 'true') {
    if (filters.status === 'Completed') {
      return []
    }

    query.dueDate = { $lt: startOfTodayUtc }
    if (!filters.status) {
      query.status = { $ne: 'Completed' }
    }
  } else if (filters.overdue === 'false') {
    query.$or = [
      { dueDate: { $exists: false } },
      { dueDate: null },
      { dueDate: { $gte: startOfTodayUtc } },
      { status: 'Completed' },
    ]
  }

  const sortField = SORT_FIELD_MAP[filters.sortBy] || 'createdAt'
  const sortDirection = filters.sortOrder === 'asc' ? 1 : -1

  const tasks = await Task.find(query)
    .sort({ [sortField]: sortDirection, _id: sortDirection })
    .populate('project', PROJECT_POPULATE_FIELDS)
    .populate('createdBy', USER_POPULATE_FIELDS)

  return tasks.map((task) => toTaskDto(task, startOfTodayUtc))
}

export const getTaskById = async (taskId, userId) => {
  const { task } = await findAccessibleTaskWithProjectOrThrow(taskId, userId)
  return formatSingleTask(task)
}

export const updateTask = async (taskId, userId, payload) => {
  const updates = {}

  for (const field of EDITABLE_TASK_FIELDS) {
    if (Object.hasOwn(payload, field)) {
      updates[field] = payload[field]
    }
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'Provide at least one valid task field to update.')
  }

  const { task, project } = await findAccessibleTaskWithProjectOrThrow(taskId, userId)
  assertProjectNotArchived(project)

  if (Object.hasOwn(updates, 'title')) {
    task.title = updates.title
  }

  if (Object.hasOwn(updates, 'description')) {
    task.description = updates.description === null ? '' : updates.description
  }

  if (Object.hasOwn(updates, 'status')) {
    task.status = updates.status
  }

  if (Object.hasOwn(updates, 'priority')) {
    task.priority = updates.priority
  }

  if (Object.hasOwn(updates, 'dueDate')) {
    task.dueDate = normalizeDueDateValue(updates.dueDate)
  }

  await task.save()
  return formatSingleTask(task)
}

export const updateTaskStatus = async (taskId, userId, status) => {
  const { task, project } = await findAccessibleTaskWithProjectOrThrow(taskId, userId)
  assertProjectNotArchived(project)

  task.status = status
  await task.save()
  return formatSingleTask(task)
}

export const deleteTask = async (taskId, userId) => {
  const { task, project } = await findAccessibleTaskWithProjectOrThrow(taskId, userId)

  const canDelete =
    isProjectOwner(project, userId) || toIdString(task.createdBy) === toIdString(userId)

  if (!canDelete) {
    throw createHttpError(
      403,
      'Only the project owner or task creator can delete this task.',
    )
  }

  assertProjectNotArchived(project)

  await Task.deleteOne({ _id: task._id })
  return { deletedTaskId: task._id.toString() }
}
