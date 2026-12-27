import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import app from '../src/app.js'
import Project from '../src/models/Project.js'
import Task from '../src/models/Task.js'
import User from '../src/models/User.js'

const TEST_DB_SEGMENT_PATTERN = /(^|[-_])test([-_]|$)/i
const createdUserIds = new Set()
const createdProjectIds = new Set()
const createdTaskIds = new Set()
const testAgent = () => request.agent(app)

let owner
let member
let outsider

const parseDatabaseName = (uri) => {
  if (typeof uri !== 'string' || uri.trim().length === 0) {
    throw new Error('MongoDB URI must be a non-empty string.')
  }

  const withoutFragment = uri.trim().split('#')[0]
  const [uriWithoutQuery] = withoutFragment.split('?')
  const match = /^mongodb(?:\+srv)?:\/\/[^/]+\/([^/]+)$/.exec(uriWithoutQuery)

  if (!match) {
    throw new Error('MongoDB URI must include an explicit database name.')
  }

  let databaseName
  try {
    databaseName = decodeURIComponent(match[1]).trim()
  } catch {
    throw new Error('MongoDB URI database name is invalid.')
  }

  if (!databaseName) {
    throw new Error('MongoDB URI database name must not be empty.')
  }

  return databaseName
}

const assertSafeTestEnvironment = (env) => {
  const normalDatabaseUri = typeof env.MONGODB_URI === 'string' ? env.MONGODB_URI.trim() : ''
  const testDatabaseUri =
    typeof env.MONGODB_TEST_URI === 'string' ? env.MONGODB_TEST_URI.trim() : ''
  const jwtSecret = typeof env.JWT_SECRET === 'string' ? env.JWT_SECRET.trim() : ''
  const csrfSecret = typeof env.CSRF_SECRET === 'string' ? env.CSRF_SECRET.trim() : ''

  if (!normalDatabaseUri) {
    throw new Error('MONGODB_URI must be configured to verify test database isolation.')
  }

  if (!testDatabaseUri) {
    throw new Error('MONGODB_TEST_URI must point to a dedicated test database.')
  }

  const normalDbName = parseDatabaseName(normalDatabaseUri)
  const testDbName = parseDatabaseName(testDatabaseUri)

  if (
    testDatabaseUri === normalDatabaseUri ||
    testDbName.toLowerCase() === normalDbName.toLowerCase()
  ) {
    throw new Error('MONGODB_TEST_URI must not point to the normal development database.')
  }

  if (!TEST_DB_SEGMENT_PATTERN.test(testDbName)) {
    throw new Error('MONGODB_TEST_URI database name must contain "test" as a separate segment.')
  }

  if (!jwtSecret || !csrfSecret) {
    throw new Error('JWT_SECRET and CSRF_SECRET must be configured for dashboard tests.')
  }

  if (jwtSecret === csrfSecret) {
    throw new Error('JWT_SECRET and CSRF_SECRET must be distinct values.')
  }

  return { testDatabaseUri }
}

const registerSession = async (name) => {
  const agent = testAgent()
  const csrfResponse = await agent.get('/api/auth/csrf')
  expect(csrfResponse.status).toBe(200)

  const response = await agent
    .post('/api/auth/register')
    .set('X-CSRF-Token', csrfResponse.body.data.csrfToken)
    .send({
      name,
      email: `dashboard-test-${crypto.randomUUID()}@example.test`,
      password: 'correct-horse-battery',
    })

  expect(response.status).toBe(201)
  createdUserIds.add(response.body.data.user.id)

  return {
    agent,
    user: response.body.data.user,
    csrfToken: response.body.data.csrfToken,
  }
}

const createProjectForOwner = async ({ name, withMember = false, status } = {}) => {
  const payload = { name }
  if (status) {
    payload.status = status
  }

  const response = await owner.agent
    .post('/api/projects')
    .set('X-CSRF-Token', owner.csrfToken)
    .send(payload)

  expect(response.status).toBe(201)
  const { project } = response.body.data
  createdProjectIds.add(project.id)

  if (withMember) {
    await Project.updateOne({ _id: project.id }, { $set: { members: [member.user.id] } })
  }

  return project
}

const createTaskForOwner = async (projectId, overrides = {}) => {
  const response = await owner.agent
    .post('/api/tasks')
    .set('X-CSRF-Token', owner.csrfToken)
    .send({
      title: 'Dashboard task',
      project: projectId,
      ...overrides,
    })

  expect(response.status).toBe(201)
  const { task } = response.body.data
  createdTaskIds.add(task.id)
  return task
}

const cleanupTasksAndProjects = async () => {
  if (createdTaskIds.size > 0) {
    await Task.deleteMany({ _id: { $in: [...createdTaskIds] } })
    createdTaskIds.clear()
  }

  if (createdProjectIds.size > 0) {
    await Project.deleteMany({ _id: { $in: [...createdProjectIds] } })
    createdProjectIds.clear()
  }
}

const cleanupUsers = async () => {
  if (createdUserIds.size > 0) {
    await User.deleteMany({ _id: { $in: [...createdUserIds] } })
    createdUserIds.clear()
  }
}

beforeAll(async () => {
  const { testDatabaseUri } = assertSafeTestEnvironment(process.env)
  await mongoose.connect(testDatabaseUri)

  try {
    owner = await registerSession('Dashboard Owner')
    member = await registerSession('Dashboard Member')
    outsider = await registerSession('Dashboard Outsider')
  } catch (error) {
    await cleanupTasksAndProjects()
    await cleanupUsers()
    await mongoose.disconnect()
    throw error
  }
})

afterEach(async () => {
  await cleanupTasksAndProjects()
})

afterAll(async () => {
  await cleanupTasksAndProjects()
  await cleanupUsers()
  await mongoose.disconnect()
})

describe('dashboard stats API', () => {
  it('requires authentication', async () => {
    const response = await request(app).get('/api/dashboard/stats')
    expect(response.status).toBe(401)
    expect(response.body.success).toBe(false)
  })

  it('returns zeroes and empty lists for an empty workspace', async () => {
    const response = await owner.agent.get('/api/dashboard/stats')
    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data).toEqual({
      counts: {
        totalProjects: 0,
        archivedProjects: 0,
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        overdueTasks: 0,
      },
      overallProgress: 0,
      recentProjects: [],
      recentTasks: [],
    })
  })

  it('computes accurate statistics, scopes access across owner/member/outsider, includes archived totals, and protects sensitive data', async () => {
    const sharedProject = await createProjectForOwner({
      name: 'Shared Dashboard Project',
      withMember: true,
    })
    const privateProject = await createProjectForOwner({
      name: 'Private Active Project',
      withMember: false,
    })
    const archivedProject = await createProjectForOwner({
      name: 'Archived Project',
      withMember: false,
    })

    const todayUtc = new Date()
    const todayDateString = `${todayUtc.getUTCFullYear()}-${String(
      todayUtc.getUTCMonth() + 1,
    ).padStart(2, '0')}-${String(todayUtc.getUTCDate()).padStart(2, '0')}`

    await createTaskForOwner(sharedProject.id, {
      title: 'Shared Todo Past Due',
      status: 'Todo',
      priority: 'High',
      dueDate: '2020-01-01',
    })
    await createTaskForOwner(sharedProject.id, {
      title: 'Shared In Review Today',
      status: 'In Review',
      priority: 'Medium',
      dueDate: todayDateString,
    })
    await createTaskForOwner(sharedProject.id, {
      title: 'Shared In Progress Future',
      status: 'In Progress',
      priority: 'Urgent',
      dueDate: '2099-12-31',
    })
    await createTaskForOwner(sharedProject.id, {
      title: 'Shared Completed Past Due',
      status: 'Completed',
      priority: 'Low',
      dueDate: '2020-01-01',
    })
    await createTaskForOwner(privateProject.id, {
      title: 'Private No Due Date',
      status: 'Todo',
      priority: 'Medium',
    })
    await createTaskForOwner(archivedProject.id, {
      title: 'Archived Overdue Task',
      status: 'In Progress',
      priority: 'High',
      dueDate: '2021-06-15',
    })

    const archiveResponse = await owner.agent
      .delete(`/api/projects/${archivedProject.id}`)
      .set('X-CSRF-Token', owner.csrfToken)
    expect(archiveResponse.status).toBe(200)

    const ownerResponse = await owner.agent.get('/api/dashboard/stats')
    expect(ownerResponse.status).toBe(200)
    expect(ownerResponse.body.data.counts).toEqual({
      totalProjects: 3,
      archivedProjects: 1,
      totalTasks: 6,
      completedTasks: 1,
      pendingTasks: 3,
      inProgressTasks: 2,
      overdueTasks: 2,
    })
    expect(ownerResponse.body.data.overallProgress).toBe(17)

    const sharedProjectSummary = ownerResponse.body.data.recentProjects.find(
      (project) => project.id === sharedProject.id,
    )
    expect(sharedProjectSummary.taskStats).toEqual({
      total: 4,
      completed: 1,
      progress: 25,
    })

    const completedPastTask = ownerResponse.body.data.recentTasks.find(
      (task) => task.title === 'Shared Completed Past Due',
    )
    if (completedPastTask) {
      expect(completedPastTask.isOverdue).toBe(false)
    }

    const memberResponse = await member.agent.get('/api/dashboard/stats')
    expect(memberResponse.status).toBe(200)
    expect(memberResponse.body.data.counts).toEqual({
      totalProjects: 1,
      archivedProjects: 0,
      totalTasks: 4,
      completedTasks: 1,
      pendingTasks: 2,
      inProgressTasks: 1,
      overdueTasks: 1,
    })
    expect(memberResponse.body.data.overallProgress).toBe(25)
    expect(memberResponse.body.data.recentProjects.map((project) => project.id)).toEqual([
      sharedProject.id,
    ])

    const outsiderResponse = await outsider.agent.get('/api/dashboard/stats')
    expect(outsiderResponse.status).toBe(200)
    expect(outsiderResponse.body.data.counts.totalProjects).toBe(0)
    expect(outsiderResponse.body.data.counts.totalTasks).toBe(0)
    expect(outsiderResponse.body.data.recentProjects).toEqual([])
    expect(outsiderResponse.body.data.recentTasks).toEqual([])

    const serializedPayload = JSON.stringify(ownerResponse.body)
    expect(serializedPayload).not.toContain('password')
    expect(serializedPayload).not.toContain('authVersion')
    expect(serializedPayload).not.toContain(owner.user.email)
    expect(serializedPayload).not.toContain(member.user.email)
  })

  it('limits recent projects and recent tasks to 5 each ordered by most recently updated', async () => {
    const projectIds = []
    for (let index = 1; index <= 6; index += 1) {
      const project = await createProjectForOwner({ name: `Project ${index}` })
      projectIds.push(project.id)
    }

    const taskIds = []
    for (let index = 1; index <= 6; index += 1) {
      const task = await createTaskForOwner(projectIds[0], { title: `Task ${index}` })
      taskIds.push(task.id)
    }

    const baseTime = new Date('2026-12-01T00:00:00.000Z').getTime()
    for (let index = 0; index < projectIds.length; index += 1) {
      await Project.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(projectIds[index]) },
        { $set: { updatedAt: new Date(baseTime + index * 60_000) } },
      )
    }
    for (let index = 0; index < taskIds.length; index += 1) {
      await Task.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(taskIds[index]) },
        { $set: { updatedAt: new Date(baseTime + index * 60_000) } },
      )
    }

    const response = await owner.agent.get('/api/dashboard/stats')
    expect(response.status).toBe(200)

    const { counts, recentProjects, recentTasks } = response.body.data
    expect(counts.totalProjects).toBe(6)
    expect(counts.totalTasks).toBe(6)
    expect(recentProjects).toHaveLength(5)
    expect(recentTasks).toHaveLength(5)
    expect(recentProjects[0].id).toBe(projectIds[5])
    expect(recentProjects[4].id).toBe(projectIds[1])
    expect(recentTasks[0].id).toBe(taskIds[5])
    expect(recentTasks[4].id).toBe(taskIds[1])
  })
})
