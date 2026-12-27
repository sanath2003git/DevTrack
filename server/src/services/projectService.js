import Project, { PROJECT_STATUSES } from '../models/Project.js'
import Task from '../models/Task.js'
import { canAccessProject, isProjectOwner } from '../utils/permissions.js'

const EMPTY_TASK_STATS = Object.freeze({
  total: 0,
  completed: 0,
  progress: 0,
})

const USER_POPULATE_FIELDS = 'name email'
const EDITABLE_PROJECT_FIELDS = ['name', 'description', 'status', 'deadline']

const createHttpError = (status, message) => {
  const error = new Error(message)
  error.status = status
  return error
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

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

const toProjectDto = (project, taskStats = EMPTY_TASK_STATS) => ({
  id: project._id.toString(),
  name: project.name,
  description: project.description ?? '',
  owner: toUserSummary(project.owner),
  members: Array.isArray(project.members)
    ? project.members.map(toUserSummary).filter(Boolean)
    : [],
  status: project.status || 'Active',
  deadline: project.deadline ?? null,
  taskStats: {
    total: taskStats.total,
    completed: taskStats.completed,
    progress: taskStats.progress,
  },
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
})

const populateProjectUsers = (project) =>
  project.populate([
    { path: 'owner', select: USER_POPULATE_FIELDS },
    { path: 'members', select: USER_POPULATE_FIELDS },
  ])

const getTaskStatsByProjectIds = async (projectIds) => {
  const statsMap = new Map()

  if (!Array.isArray(projectIds) || projectIds.length === 0) {
    return statsMap
  }

  const rows = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        total: { $sum: 1 },
        completed: {
          $sum: {
            $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0],
          },
        },
      },
    },
  ])

  for (const row of rows) {
    const total = row.total || 0
    const completed = row.completed || 0
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0
    statsMap.set(row._id.toString(), { total, completed, progress })
  }

  return statsMap
}

const normalizeDeadlineValue = (value) => {
  if (value === null || value === '') {
    return undefined
  }

  return new Date(value.trim())
}

const findProjectOrThrow = async (projectId) => {
  const project = await Project.findById(projectId)

  if (!project) {
    throw createHttpError(404, 'Project not found.')
  }

  return project
}

const findOwnedProjectOrThrow = async (projectId, userId) => {
  const project = await findProjectOrThrow(projectId)

  if (!isProjectOwner(project, userId)) {
    throw createHttpError(403, 'Only the project owner can modify this project.')
  }

  return project
}

const formatSingleProject = async (project) => {
  await populateProjectUsers(project)
  const statsMap = await getTaskStatsByProjectIds([project._id])
  return toProjectDto(project, statsMap.get(project._id.toString()))
}

export const createProject = async (userId, payload) => {
  const projectData = {
    name: payload.name,
    owner: userId,
    members: [],
    status: payload.status || 'Active',
  }

  if (payload.description !== undefined && payload.description !== null) {
    projectData.description = payload.description
  }

  if (payload.deadline !== undefined) {
    const deadline = normalizeDeadlineValue(payload.deadline)
    if (deadline) {
      projectData.deadline = deadline
    }
  }

  const project = await Project.create(projectData)
  return formatSingleProject(project)
}

export const listProjects = async (userId, filters = {}) => {
  const query = {
    $or: [{ owner: userId }, { members: userId }],
  }

  if (filters.status) {
    query.status = filters.status
  }

  if (filters.search) {
    query.name = { $regex: escapeRegExp(filters.search), $options: 'i' }
  }

  const projects = await Project.find(query)
    .sort({ updatedAt: -1 })
    .populate('owner', USER_POPULATE_FIELDS)
    .populate('members', USER_POPULATE_FIELDS)

  const statsMap = await getTaskStatsByProjectIds(projects.map((project) => project._id))

  return projects.map((project) =>
    toProjectDto(project, statsMap.get(project._id.toString())),
  )
}

export const getProjectById = async (projectId, userId) => {
  const project = await findProjectOrThrow(projectId)

  if (!canAccessProject(project, userId)) {
    throw createHttpError(403, 'You do not have permission to access this project.')
  }

  return formatSingleProject(project)
}

export const updateProject = async (projectId, userId, payload) => {
  const updates = {}

  for (const field of EDITABLE_PROJECT_FIELDS) {
    if (Object.hasOwn(payload, field)) {
      updates[field] = payload[field]
    }
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'Provide at least one valid project field to update.')
  }

  const project = await findOwnedProjectOrThrow(projectId, userId)

  if (Object.hasOwn(updates, 'name')) {
    project.name = updates.name
  }

  if (Object.hasOwn(updates, 'description')) {
    project.description = updates.description === null ? '' : updates.description
  }

  if (Object.hasOwn(updates, 'status')) {
    project.status = updates.status
  }

  if (Object.hasOwn(updates, 'deadline')) {
    project.deadline = normalizeDeadlineValue(updates.deadline)
  }

  await project.save()
  return formatSingleProject(project)
}

export const archiveProject = async (projectId, userId) => {
  const project = await findOwnedProjectOrThrow(projectId, userId)
  project.status = 'Archived'
  await project.save()
  return formatSingleProject(project)
}

export const restoreProject = async (projectId, userId, targetStatus = 'Active') => {
  if (!PROJECT_STATUSES.includes(targetStatus) || targetStatus === 'Archived') {
    throw createHttpError(400, 'Restore status must be Active, On Hold, or Completed.')
  }

  const project = await findOwnedProjectOrThrow(projectId, userId)
  project.status = targetStatus
  await project.save()
  return formatSingleProject(project)
}
