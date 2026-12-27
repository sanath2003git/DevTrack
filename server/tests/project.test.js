import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import app from '../src/app.js'
import Project from '../src/models/Project.js'
import Task from '../src/models/Task.js'
import User from '../src/models/User.js'
import { restoreProject } from '../src/services/projectService.js'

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
    throw new Error('JWT_SECRET and CSRF_SECRET must be configured for project tests.')
  }

  if (jwtSecret === csrfSecret) {
    throw new Error('JWT_SECRET and CSRF_SECRET must be distinct values.')
  }

  return { testDatabaseUri }
}

const registerSession = async (name = 'Project Test User') => {
  const agent = testAgent()
  const csrfResponse = await agent.get('/api/auth/csrf')
  expect(csrfResponse.status).toBe(200)

  const response = await agent
    .post('/api/auth/register')
    .set('X-CSRF-Token', csrfResponse.body.data.csrfToken)
    .send({
      name,
      email: `project-test-${crypto.randomUUID()}@example.test`,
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

const createProjectRequest = async (session, overrides = {}) => {
  const response = await session.agent
    .post('/api/projects')
    .set('X-CSRF-Token', session.csrfToken)
    .send({
      name: 'DevTrack Core API',
      description: 'Core backend development project.',
      deadline: '2027-01-15',
      ...overrides,
    })

  if (response.status === 201 && response.body?.data?.project?.id) {
    createdProjectIds.add(response.body.data.project.id)
  }

  return response
}

const cleanupProjectsAndTasks = async () => {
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
    owner = await registerSession('Project Owner')
    member = await registerSession('Project Member')
    outsider = await registerSession('Project Outsider')
  } catch (error) {
    await cleanupProjectsAndTasks()
    await cleanupUsers()
    await mongoose.disconnect()
    throw error
  }
})

afterEach(async () => {
  await cleanupProjectsAndTasks()
})

afterAll(async () => {
  await cleanupProjectsAndTasks()
  await cleanupUsers()
  await mongoose.disconnect()
})

describe('projects API', () => {
  it('requires authentication on all routes and CSRF tokens on mutating routes', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString()

    expect((await request(app).get('/api/projects')).status).toBe(401)
    expect((await request(app).post('/api/projects').send({ name: 'Unauthorized' })).status).toBe(
      401,
    )
    expect((await request(app).get(`/api/projects/${fakeId}`)).status).toBe(401)
    expect(
      (await request(app).put(`/api/projects/${fakeId}`).send({ name: 'Updated' })).status,
    ).toBe(401)
    expect((await request(app).delete(`/api/projects/${fakeId}`)).status).toBe(401)

    expect((await owner.agent.post('/api/projects').send({ name: 'No CSRF' })).status).toBe(403)
    expect(
      (await owner.agent.put(`/api/projects/${fakeId}`).send({ name: 'No CSRF' })).status,
    ).toBe(403)
    expect((await owner.agent.delete(`/api/projects/${fakeId}`)).status).toBe(403)
  })

  it('creates a project with defaults, safe user DTOs, and zero task statistics', async () => {
    const response = await createProjectRequest(owner, {
      name: '  API Platform  ',
      description: '  Service layer refactor  ',
    })

    expect(response.status).toBe(201)
    expect(response.body.success).toBe(true)

    const { project } = response.body.data
    expect(project.name).toBe('API Platform')
    expect(project.description).toBe('Service layer refactor')
    expect(project.status).toBe('Active')
    expect(project.members).toEqual([])
    expect(project.owner).toEqual({
      id: owner.user.id,
      name: owner.user.name,
      email: owner.user.email,
    })
    expect(project.owner).not.toHaveProperty('password')
    expect(project.owner).not.toHaveProperty('authVersion')
    expect(project.taskStats).toEqual({ total: 0, completed: 0, progress: 0 })
    expect(project.deadline).toBeTruthy()
  })

  it('rejects invalid creation payloads with field-level validation errors', async () => {
    const response = await owner.agent
      .post('/api/projects')
      .set('X-CSRF-Token', owner.csrfToken)
      .send({
        name: 'A',
        description: 'x'.repeat(1001),
        status: 'Unknown',
        deadline: '2026-02-31',
      })

    expect(response.status).toBe(400)
    expect(response.body.success).toBe(false)
    expect(Array.isArray(response.body.errors)).toBe(true)

    const fields = response.body.errors.map((entry) => entry.field)
    expect(fields).toContain('name')
    expect(fields).toContain('description')
    expect(fields).toContain('status')
    expect(fields).toContain('deadline')
  })

  it('lists only projects accessible to the caller and supports status and search filters', async () => {
    const ownedProjectRes = await createProjectRequest(owner, {
      name: 'Alpha Workspace',
      status: 'Active',
    })
    const completedProjectRes = await createProjectRequest(owner, {
      name: 'Beta Release (v2)',
      status: 'Completed',
    })
    const sharedProjectRes = await createProjectRequest(owner, {
      name: 'Gamma Shared',
      status: 'Active',
    })

    const sharedProjectId = sharedProjectRes.body.data.project.id
    await Project.updateOne({ _id: sharedProjectId }, { $set: { members: [member.user.id] } })

    const ownerList = await owner.agent.get('/api/projects')
    expect(ownerList.status).toBe(200)
    expect(ownerList.body.data.projects.map((p) => p.id)).toEqual(
      expect.arrayContaining([
        ownedProjectRes.body.data.project.id,
        completedProjectRes.body.data.project.id,
        sharedProjectId,
      ]),
    )

    const memberList = await member.agent.get('/api/projects')
    expect(memberList.status).toBe(200)
    expect(memberList.body.data.projects.map((p) => p.id)).toEqual([sharedProjectId])

    const outsiderList = await outsider.agent.get('/api/projects')
    expect(outsiderList.status).toBe(200)
    expect(outsiderList.body.data.projects).toEqual([])

    const filteredByStatus = await owner.agent.get('/api/projects?status=Completed')
    expect(filteredByStatus.status).toBe(200)
    expect(filteredByStatus.body.data.projects.map((p) => p.id)).toEqual([
      completedProjectRes.body.data.project.id,
    ])

    const filteredBySearch = await owner.agent.get('/api/projects?search=(v2)')
    expect(filteredBySearch.status).toBe(200)
    expect(filteredBySearch.body.data.projects.map((p) => p.id)).toEqual([
      completedProjectRes.body.data.project.id,
    ])

    const invalidFilter = await owner.agent.get('/api/projects?status=Invalid')
    expect(invalidFilter.status).toBe(400)
  })

  it('enforces access rules on project details, invalid IDs, and missing resources', async () => {
    const created = await createProjectRequest(owner, { name: 'Protected Project' })
    const projectId = created.body.data.project.id
    await Project.updateOne({ _id: projectId }, { $set: { members: [member.user.id] } })

    expect((await owner.agent.get(`/api/projects/${projectId}`)).status).toBe(200)
    expect((await member.agent.get(`/api/projects/${projectId}`)).status).toBe(200)
    expect((await outsider.agent.get(`/api/projects/${projectId}`)).status).toBe(403)

    expect((await owner.agent.get('/api/projects/not-a-valid-id')).status).toBe(400)
    expect((await owner.agent.get('/api/projects/0123456789ab')).status).toBe(400)

    const missingId = new mongoose.Types.ObjectId().toString()
    expect((await owner.agent.get(`/api/projects/${missingId}`)).status).toBe(404)
  })

  it('restricts updates to owners and blocks mass assignment of owner and members', async () => {
    const created = await createProjectRequest(owner, { name: 'Original Name' })
    const projectId = created.body.data.project.id
    await Project.updateOne({ _id: projectId }, { $set: { members: [member.user.id] } })

    const memberUpdate = await member.agent
      .put(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', member.csrfToken)
      .send({ name: 'Member Attempt' })
    expect(memberUpdate.status).toBe(403)

    const outsiderUpdate = await outsider.agent
      .put(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', outsider.csrfToken)
      .send({ name: 'Outsider Attempt' })
    expect(outsiderUpdate.status).toBe(403)

    const onlyDisallowed = await owner.agent
      .put(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({ owner: outsider.user.id, members: [outsider.user.id] })
    expect(onlyDisallowed.status).toBe(400)

    const ownerCreateMassAssign = await createProjectRequest(owner, {
      name: 'Safe Create',
      owner: outsider.user.id,
      members: [outsider.user.id],
    })
    expect(ownerCreateMassAssign.status).toBe(201)
    expect(ownerCreateMassAssign.body.data.project.owner.id).toBe(owner.user.id)
    expect(ownerCreateMassAssign.body.data.project.members).toEqual([])

    const ownerUpdate = await owner.agent
      .put(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({
        name: 'Updated Name',
        status: 'On Hold',
        deadline: null,
        owner: outsider.user.id,
        members: [],
      })
    expect(ownerUpdate.status).toBe(200)
    expect(ownerUpdate.body.data.project.name).toBe('Updated Name')
    expect(ownerUpdate.body.data.project.status).toBe('On Hold')
    expect(ownerUpdate.body.data.project.deadline).toBeNull()
    expect(ownerUpdate.body.data.project.owner.id).toBe(owner.user.id)
    expect(ownerUpdate.body.data.project.members.map((m) => m.id)).toEqual([member.user.id])
  })

  it('archives via DELETE without removing project or tasks, supports restore, and computes task stats', async () => {
    const created = await createProjectRequest(owner, { name: 'Archivable Project' })
    const projectId = created.body.data.project.id
    await Project.updateOne({ _id: projectId }, { $set: { members: [member.user.id] } })

    const firstTask = await Task.create({
      title: 'Completed setup',
      project: projectId,
      createdBy: owner.user.id,
      status: 'Completed',
      priority: 'Medium',
    })
    const secondTask = await Task.create({
      title: 'Pending API work',
      project: projectId,
      createdBy: owner.user.id,
      status: 'In Progress',
      priority: 'High',
    })
    createdTaskIds.add(firstTask.id)
    createdTaskIds.add(secondTask.id)

    const memberArchive = await member.agent
      .delete(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', member.csrfToken)
    expect(memberArchive.status).toBe(403)

    const archiveResponse = await owner.agent
      .delete(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', owner.csrfToken)
    expect(archiveResponse.status).toBe(200)
    expect(archiveResponse.body.data.project.status).toBe('Archived')
    expect(archiveResponse.body.data.project.taskStats).toEqual({
      total: 2,
      completed: 1,
      progress: 50,
    })

    const storedProject = await Project.findById(projectId)
    expect(storedProject).not.toBeNull()
    expect(storedProject.status).toBe('Archived')

    const storedTasks = await Task.find({ project: projectId })
    expect(storedTasks).toHaveLength(2)

    const memberRestore = await member.agent
      .put(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', member.csrfToken)
      .send({ status: 'Active' })
    expect(memberRestore.status).toBe(403)

    const restoreResponse = await owner.agent
      .put(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({ status: 'Active' })
    expect(restoreResponse.status).toBe(200)
    expect(restoreResponse.body.data.project.status).toBe('Active')

    await owner.agent
      .delete(`/api/projects/${projectId}`)
      .set('X-CSRF-Token', owner.csrfToken)

    await expect(restoreProject(projectId, owner.user.id, 'Archived')).rejects.toMatchObject({
      status: 400,
    })
    const restoredViaService = await restoreProject(projectId, owner.user.id, 'Active')
    expect(restoredViaService.status).toBe('Active')
  })
})
