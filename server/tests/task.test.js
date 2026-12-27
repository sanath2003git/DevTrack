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
    throw new Error('JWT_SECRET and CSRF_SECRET must be configured for task tests.')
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
      email: `task-test-${crypto.randomUUID()}@example.test`,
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

const createProjectForOwner = async ({ name = 'Task Test Project', withMember = true, status } = {}) => {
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

const createTaskRequest = async (session, projectId, overrides = {}) => {
  const response = await session.agent
    .post('/api/tasks')
    .set('X-CSRF-Token', session.csrfToken)
    .send({
      title: 'Implement task endpoint',
      project: projectId,
      ...overrides,
    })

  if (response.status === 201 && response.body?.data?.task?.id) {
    createdTaskIds.add(response.body.data.task.id)
  }

  return response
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
    owner = await registerSession('Task Owner')
    member = await registerSession('Task Member')
    outsider = await registerSession('Task Outsider')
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

describe('tasks API', () => {
  it('requires authentication on all routes and CSRF tokens on mutating routes', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString()

    expect((await request(app).get('/api/tasks')).status).toBe(401)
    expect(
      (await request(app).post('/api/tasks').send({ title: 'No Auth', project: fakeId })).status,
    ).toBe(401)
    expect((await request(app).get(`/api/tasks/${fakeId}`)).status).toBe(401)
    expect((await request(app).put(`/api/tasks/${fakeId}`).send({ title: 'Updated' })).status).toBe(
      401,
    )
    expect(
      (await request(app).patch(`/api/tasks/${fakeId}/status`).send({ status: 'Completed' }))
        .status,
    ).toBe(401)
    expect((await request(app).delete(`/api/tasks/${fakeId}`)).status).toBe(401)

    expect(
      (await owner.agent.post('/api/tasks').send({ title: 'No CSRF', project: fakeId })).status,
    ).toBe(403)
    expect(
      (await owner.agent.put(`/api/tasks/${fakeId}`).send({ title: 'No CSRF' })).status,
    ).toBe(403)
    expect(
      (await owner.agent.patch(`/api/tasks/${fakeId}/status`).send({ status: 'Completed' })).status,
    ).toBe(403)
    expect((await owner.agent.delete(`/api/tasks/${fakeId}`)).status).toBe(403)
  })

  it('creates tasks with defaults, safe user DTOs, overdue calculation, and member creation support', async () => {
    const project = await createProjectForOwner()

    const ownerTaskRes = await createTaskRequest(owner, project.id, {
      title: '  Write validators  ',
      description: '  Validate body and query  ',
      dueDate: '2020-01-15',
    })
    expect(ownerTaskRes.status).toBe(201)
    expect(ownerTaskRes.body.success).toBe(true)

    const ownerTask = ownerTaskRes.body.data.task
    expect(ownerTask.title).toBe('Write validators')
    expect(ownerTask.description).toBe('Validate body and query')
    expect(ownerTask.status).toBe('Todo')
    expect(ownerTask.priority).toBe('Medium')
    expect(ownerTask.isOverdue).toBe(true)
    expect(ownerTask.assignedTo).toBeNull()
    expect(ownerTask.project).toEqual({
      id: project.id,
      name: project.name,
      status: 'Active',
    })
    expect(ownerTask.createdBy).toEqual({
      id: owner.user.id,
      name: owner.user.name,
      email: owner.user.email,
    })
    expect(ownerTask.createdBy).not.toHaveProperty('password')
    expect(ownerTask.createdBy).not.toHaveProperty('authVersion')

    const memberTaskRes = await createTaskRequest(member, project.id, {
      title: 'Member created task',
      status: 'Completed',
      priority: 'Urgent',
      dueDate: '2020-01-15',
      createdBy: outsider.user.id,
      assignedTo: outsider.user.id,
    })
    expect(memberTaskRes.status).toBe(201)
    expect(memberTaskRes.body.data.task.createdBy.id).toBe(member.user.id)
    expect(memberTaskRes.body.data.task.assignedTo).toBeNull()
    expect(memberTaskRes.body.data.task.isOverdue).toBe(false)

    const outsiderCreateRes = await createTaskRequest(outsider, project.id, {
      title: 'Outsider attempt',
    })
    expect(outsiderCreateRes.status).toBe(403)
  })

  it('rejects invalid titles, descriptions, enums, due dates, and IDs', async () => {
    const project = await createProjectForOwner()

    const invalidCreate = await owner.agent
      .post('/api/tasks')
      .set('X-CSRF-Token', owner.csrfToken)
      .send({
        title: 'A',
        project: 'not-an-id',
        description: 'x'.repeat(2001),
        status: 'InvalidStatus',
        priority: 'Critical',
        dueDate: '2026-02-31',
      })
    expect(invalidCreate.status).toBe(400)
    expect(Array.isArray(invalidCreate.body.errors)).toBe(true)

    const fields = invalidCreate.body.errors.map((entry) => entry.field)
    expect(fields).toContain('title')
    expect(fields).toContain('project')
    expect(fields).toContain('description')
    expect(fields).toContain('status')
    expect(fields).toContain('priority')
    expect(fields).toContain('dueDate')

    const missingProjectId = new mongoose.Types.ObjectId().toString()
    expect((await createTaskRequest(owner, missingProjectId)).status).toBe(404)

    expect((await owner.agent.get('/api/tasks/not-a-valid-id')).status).toBe(400)
    expect((await owner.agent.get('/api/tasks/0123456789ab')).status).toBe(400)
    expect((await owner.agent.get(`/api/tasks/${missingProjectId}`)).status).toBe(404)

    const invalidQuery = await owner.agent.get('/api/tasks?status=Wrong&sortBy=password')
    expect(invalidQuery.status).toBe(400)
  })

  it('lists scoped tasks with filtering, regex-safe search, overdue filtering, and sorting', async () => {
    const sharedProject = await createProjectForOwner({ name: 'Shared Project', withMember: true })
    const privateProject = await createProjectForOwner({
      name: 'Private Project',
      withMember: false,
    })

    const overdueTaskRes = await createTaskRequest(owner, sharedProject.id, {
      title: 'Fix login bug (v2)',
      status: 'In Progress',
      priority: 'Urgent',
      dueDate: '2020-05-01',
    })
    const futureTaskRes = await createTaskRequest(owner, sharedProject.id, {
      title: 'Plan release checklist',
      status: 'Todo',
      priority: 'Low',
      dueDate: '2099-12-31',
    })
    const completedPastTaskRes = await createTaskRequest(owner, sharedProject.id, {
      title: 'Initial database setup',
      status: 'Completed',
      priority: 'Medium',
      dueDate: '2020-01-01',
    })
    const privateTaskRes = await createTaskRequest(owner, privateProject.id, {
      title: 'Owner only task',
      status: 'Todo',
      priority: 'High',
    })

    const overdueId = overdueTaskRes.body.data.task.id
    const futureId = futureTaskRes.body.data.task.id
    const completedPastId = completedPastTaskRes.body.data.task.id
    const privateId = privateTaskRes.body.data.task.id

    const memberList = await member.agent.get('/api/tasks')
    expect(memberList.status).toBe(200)
    expect(memberList.body.data.tasks.map((t) => t.id)).toEqual(
      expect.arrayContaining([overdueId, futureId, completedPastId]),
    )
    expect(memberList.body.data.tasks.map((t) => t.id)).not.toContain(privateId)

    const outsiderList = await outsider.agent.get('/api/tasks')
    expect(outsiderList.status).toBe(200)
    expect(outsiderList.body.data.tasks).toEqual([])

    const memberPrivateFilter = await member.agent.get(`/api/tasks?project=${privateProject.id}`)
    expect(memberPrivateFilter.status).toBe(403)

    const byProject = await owner.agent.get(`/api/tasks?project=${privateProject.id}`)
    expect(byProject.status).toBe(200)
    expect(byProject.body.data.tasks.map((t) => t.id)).toEqual([privateId])

    const byStatusAndPriority = await member.agent.get(
      '/api/tasks?status=In%20Progress&priority=Urgent',
    )
    expect(byStatusAndPriority.status).toBe(200)
    expect(byStatusAndPriority.body.data.tasks.map((t) => t.id)).toEqual([overdueId])

    const byRegexSearch = await member.agent.get('/api/tasks?search=(v2)')
    expect(byRegexSearch.status).toBe(200)
    expect(byRegexSearch.body.data.tasks.map((t) => t.id)).toEqual([overdueId])

    const overdueOnly = await member.agent.get('/api/tasks?overdue=true')
    expect(overdueOnly.status).toBe(200)
    expect(overdueOnly.body.data.tasks.map((t) => t.id)).toEqual([overdueId])

    const overdueCompleted = await member.agent.get('/api/tasks?overdue=true&status=Completed')
    expect(overdueCompleted.status).toBe(200)
    expect(overdueCompleted.body.data.tasks).toEqual([])

    const notOverdueOnly = await member.agent.get('/api/tasks?overdue=false')
    expect(notOverdueOnly.status).toBe(200)
    expect(notOverdueOnly.body.data.tasks.map((t) => t.id)).toEqual(
      expect.arrayContaining([futureId, completedPastId]),
    )
    expect(notOverdueOnly.body.data.tasks.map((t) => t.id)).not.toContain(overdueId)

    const sortedByDueDateDesc = await member.agent.get(
      `/api/tasks?project=${sharedProject.id}&sortBy=dueDate&sortOrder=desc`,
    )
    expect(sortedByDueDateDesc.status).toBe(200)
    expect(sortedByDueDateDesc.body.data.tasks[0].id).toBe(futureId)
  })

  it('enforces access on task details, supports updates and clearing optional fields, blocks mass assignment, and updates status via PATCH', async () => {
    const project = await createProjectForOwner()
    const otherProject = await createProjectForOwner({ name: 'Other Project', withMember: false })

    const created = await createTaskRequest(owner, project.id, {
      title: 'Original Task',
      description: 'Keep me updated',
      dueDate: '2027-03-10',
    })
    const taskId = created.body.data.task.id

    expect((await owner.agent.get(`/api/tasks/${taskId}`)).status).toBe(200)
    expect((await member.agent.get(`/api/tasks/${taskId}`)).status).toBe(200)
    expect((await outsider.agent.get(`/api/tasks/${taskId}`)).status).toBe(403)

    const onlyDisallowed = await owner.agent
      .put(`/api/tasks/${taskId}`)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({
        project: otherProject.id,
        createdBy: outsider.user.id,
        assignedTo: outsider.user.id,
      })
    expect(onlyDisallowed.status).toBe(400)

    const memberUpdate = await member.agent
      .put(`/api/tasks/${taskId}`)
      .set('X-CSRF-Token', member.csrfToken)
      .send({
        title: 'Updated by Member',
        description: null,
        priority: 'High',
        dueDate: null,
        project: otherProject.id,
        createdBy: outsider.user.id,
        assignedTo: outsider.user.id,
      })
    expect(memberUpdate.status).toBe(200)
    expect(memberUpdate.body.data.task.title).toBe('Updated by Member')
    expect(memberUpdate.body.data.task.description).toBe('')
    expect(memberUpdate.body.data.task.priority).toBe('High')
    expect(memberUpdate.body.data.task.dueDate).toBeNull()
    expect(memberUpdate.body.data.task.project.id).toBe(project.id)
    expect(memberUpdate.body.data.task.createdBy.id).toBe(owner.user.id)
    expect(memberUpdate.body.data.task.assignedTo).toBeNull()

    const outsiderUpdate = await outsider.agent
      .put(`/api/tasks/${taskId}`)
      .set('X-CSRF-Token', outsider.csrfToken)
      .send({ title: 'Blocked' })
    expect(outsiderUpdate.status).toBe(403)

    const statusPatch = await member.agent
      .patch(`/api/tasks/${taskId}/status`)
      .set('X-CSRF-Token', member.csrfToken)
      .send({ status: 'In Review' })
    expect(statusPatch.status).toBe(200)
    expect(statusPatch.body.data.task.status).toBe('In Review')

    const invalidStatusPatch = await member.agent
      .patch(`/api/tasks/${taskId}/status`)
      .set('X-CSRF-Token', member.csrfToken)
      .send({ status: 'Done' })
    expect(invalidStatusPatch.status).toBe(400)

    const outsiderStatusPatch = await outsider.agent
      .patch(`/api/tasks/${taskId}/status`)
      .set('X-CSRF-Token', outsider.csrfToken)
      .send({ status: 'Completed' })
    expect(outsiderStatusPatch.status).toBe(403)
  })

  it('enforces delete permissions, preserves parent project, and keeps project taskStats accurate', async () => {
    const project = await createProjectForOwner()

    const ownerTask = (await createTaskRequest(owner, project.id, { title: 'Owner Task' })).body
      .data.task
    const memberTask = (await createTaskRequest(member, project.id, { title: 'Member Task' }))
      .body.data.task

    let projectDetails = await owner.agent.get(`/api/projects/${project.id}`)
    expect(projectDetails.body.data.project.taskStats).toEqual({
      total: 2,
      completed: 0,
      progress: 0,
    })

    await owner.agent
      .patch(`/api/tasks/${ownerTask.id}/status`)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({ status: 'Completed' })

    projectDetails = await owner.agent.get(`/api/projects/${project.id}`)
    expect(projectDetails.body.data.project.taskStats).toEqual({
      total: 2,
      completed: 1,
      progress: 50,
    })

    const memberDeleteOwnerTask = await member.agent
      .delete(`/api/tasks/${ownerTask.id}`)
      .set('X-CSRF-Token', member.csrfToken)
    expect(memberDeleteOwnerTask.status).toBe(403)

    const outsiderDelete = await outsider.agent
      .delete(`/api/tasks/${memberTask.id}`)
      .set('X-CSRF-Token', outsider.csrfToken)
    expect(outsiderDelete.status).toBe(403)

    const ownerDeleteMemberTask = await owner.agent
      .delete(`/api/tasks/${memberTask.id}`)
      .set('X-CSRF-Token', owner.csrfToken)
    expect(ownerDeleteMemberTask.status).toBe(200)
    expect(ownerDeleteMemberTask.body.data.deletedTaskId).toBe(memberTask.id)

    const memberSelfTask = (
      await createTaskRequest(member, project.id, { title: 'Member Self Delete' })
    ).body.data.task
    const memberDeleteOwnTask = await member.agent
      .delete(`/api/tasks/${memberSelfTask.id}`)
      .set('X-CSRF-Token', member.csrfToken)
    expect(memberDeleteOwnTask.status).toBe(200)

    const stillExists = await Project.findById(project.id)
    expect(stillExists).not.toBeNull()

    projectDetails = await owner.agent.get(`/api/projects/${project.id}`)
    expect(projectDetails.body.data.project.taskStats).toEqual({
      total: 1,
      completed: 1,
      progress: 100,
    })
  })

  it('keeps archived projects read-only for tasks while returning 409 on mutations', async () => {
    const project = await createProjectForOwner()
    const created = await createTaskRequest(owner, project.id, { title: 'Pre-archive task' })
    const taskId = created.body.data.task.id

    const archiveRes = await owner.agent
      .delete(`/api/projects/${project.id}`)
      .set('X-CSRF-Token', owner.csrfToken)
    expect(archiveRes.status).toBe(200)

    expect((await owner.agent.get(`/api/tasks?project=${project.id}`)).status).toBe(200)
    expect((await member.agent.get(`/api/tasks/${taskId}`)).status).toBe(200)

    expect((await createTaskRequest(owner, project.id, { title: 'Blocked Create' })).status).toBe(
      409,
    )
    expect(
      (
        await owner.agent
          .put(`/api/tasks/${taskId}`)
          .set('X-CSRF-Token', owner.csrfToken)
          .send({ title: 'Blocked Update' })
      ).status,
    ).toBe(409)
    expect(
      (
        await member.agent
          .patch(`/api/tasks/${taskId}/status`)
          .set('X-CSRF-Token', member.csrfToken)
          .send({ status: 'Completed' })
      ).status,
    ).toBe(409)
    expect(
      (
        await owner.agent
          .delete(`/api/tasks/${taskId}`)
          .set('X-CSRF-Token', owner.csrfToken)
      ).status,
    ).toBe(409)

    const outsiderOnArchived = await outsider.agent
      .delete(`/api/tasks/${taskId}`)
      .set('X-CSRF-Token', outsider.csrfToken)
    expect(outsiderOnArchived.status).toBe(403)
  })
})
