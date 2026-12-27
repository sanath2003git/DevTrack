import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import app from '../src/app.js'
import {
  CSRF_COOKIE_NAME,
  CSRF_SESSION_COOKIE_NAME,
} from '../src/middleware/csrfProtection.js'
import User from '../src/models/User.js'
import {
  AUTH_COOKIE_NAME,
  parseJwtExpiresInToMs,
} from '../src/utils/authCookie.js'

const TEST_DB_SEGMENT_PATTERN = /(^|[-_])test([-_]|$)/i
const createdUserIds = new Set()
const testAgent = () => request.agent(app)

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
    throw new Error('JWT_SECRET and CSRF_SECRET must be configured for authentication tests.')
  }

  if (jwtSecret === csrfSecret) {
    throw new Error('JWT_SECRET and CSRF_SECRET must be distinct values.')
  }

  return { testDatabaseUri, normalDbName, testDbName }
}

const findSetCookie = (setCookies, name) =>
  (setCookies || []).find((cookie) => cookie.startsWith(`${name}=`))

const extractCookiePair = (setCookies, name) => {
  const cookie = findSetCookie(setCookies, name)
  return cookie ? cookie.split(';')[0] : null
}

const extractCookieValue = (setCookies, name) => {
  const pair = extractCookiePair(setCookies, name)
  return pair ? pair.slice(name.length + 1) : null
}

const isClearedCookie = (setCookies, name) => {
  const cookie = findSetCookie(setCookies, name)
  if (!cookie) return false
  return (
    cookie.startsWith(`${name}=;`) ||
    /Max-Age=0/i.test(cookie) ||
    /Expires=Thu, 01 Jan 1970/i.test(cookie)
  )
}

const createCsrfSession = async (agent) => {
  const response = await agent.get('/api/auth/csrf')
  expect(response.status).toBe(200)
  return {
    csrfToken: response.body.data.csrfToken,
    setCookies: response.headers['set-cookie'] || [],
  }
}

const createCsrfToken = async (agent) => (await createCsrfSession(agent)).csrfToken

const registerWithAgent = async (agent, overrides = {}) => {
  const csrfToken = await createCsrfToken(agent)
  const response = await agent
    .post('/api/auth/register')
    .set('X-CSRF-Token', csrfToken)
    .send({
      name: 'Test User',
      email: `test-${crypto.randomUUID()}@example.test`,
      password: 'correct-horse-battery',
      ...overrides,
    })

  if (response.status === 201) {
    createdUserIds.add(response.body.data.user.id)
  }

  return response
}

beforeAll(async () => {
  const { testDatabaseUri } = assertSafeTestEnvironment(process.env)
  await mongoose.connect(testDatabaseUri)
})

afterEach(async () => {
  if (createdUserIds.size > 0) {
    await User.deleteMany({ _id: { $in: [...createdUserIds] } })
    createdUserIds.clear()
  }
})

afterAll(async () => {
  await mongoose.disconnect()
})

describe('authentication API', () => {
  it('registers a user with a hashed password and HttpOnly auth cookie', async () => {
    const agent = testAgent()
    const response = await registerWithAgent(agent)

    expect(response.status).toBe(201)
    expect(response.body.data.user).not.toHaveProperty('password')
    expect(response.body.data.user).not.toHaveProperty('authVersion')

    const setCookies = response.headers['set-cookie']
    expect(setCookies.some((cookie) => cookie.startsWith(`${AUTH_COOKIE_NAME}=`))).toBe(true)
    expect(setCookies.find((cookie) => cookie.startsWith(`${AUTH_COOKIE_NAME}=`))).toMatch(
      /HttpOnly/,
    )
    expect(setCookies.find((cookie) => cookie.startsWith(`${AUTH_COOKIE_NAME}=`))).toMatch(
      /Path=\//,
    )

    const storedUser = await User.findById(response.body.data.user.id).select('+password')
    expect(storedUser.password).not.toBe('correct-horse-battery')
    expect(await bcrypt.compare('correct-horse-battery', storedUser.password)).toBe(true)
  })

  it('rejects invalid registration details and duplicate emails', async () => {
    const invalidAgent = testAgent()
    const invalidCsrfToken = await createCsrfToken(invalidAgent)
    const invalidResponse = await invalidAgent
      .post('/api/auth/register')
      .set('X-CSRF-Token', invalidCsrfToken)
      .send({ name: 'A', email: 'not-an-email', password: 'short' })
    expect(invalidResponse.status).toBe(400)

    const firstAgent = testAgent()
    const email = `duplicate-${crypto.randomUUID()}@example.test`
    const firstResponse = await registerWithAgent(firstAgent, { email })
    expect(firstResponse.status).toBe(201)

    const secondAgent = testAgent()
    const duplicateCsrfToken = await createCsrfToken(secondAgent)
    const duplicateResponse = await secondAgent
      .post('/api/auth/register')
      .set('X-CSRF-Token', duplicateCsrfToken)
      .send({
        name: 'Other User',
        email,
        password: 'correct-horse-battery',
      })
    expect(duplicateResponse.status).toBe(409)
  })

  it('returns a generic error for invalid credentials and supports login/logout invalidation', async () => {
    const registeredAgent = testAgent()
    const registered = await registerWithAgent(registeredAgent)
    expect(registered.status).toBe(201)
    const email = registered.body.data.user.email

    const loginAgent = testAgent()
    const loginCsrfToken = await createCsrfToken(loginAgent)
    const failedLogin = await loginAgent
      .post('/api/auth/login')
      .set('X-CSRF-Token', loginCsrfToken)
      .send({ email, password: 'wrong-password' })
    expect(failedLogin.status).toBe(401)
    expect(failedLogin.body.message).toBe('Invalid email or password.')

    const freshAgent = testAgent()
    const freshCsrfToken = await createCsrfToken(freshAgent)
    const successfulLogin = await freshAgent
      .post('/api/auth/login')
      .set('X-CSRF-Token', freshCsrfToken)
      .send({ email, password: 'correct-horse-battery' })
    expect(successfulLogin.status).toBe(200)

    const me = await freshAgent.get('/api/auth/me')
    expect(me.status).toBe(200)
    expect(me.body.data.user.email).toBe(email)
    expect(me.body.data.user).not.toHaveProperty('password')

    const logoutCsrfToken = successfulLogin.body.data.csrfToken
    const logout = await freshAgent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', logoutCsrfToken)
    expect(logout.status).toBe(200)
    expect(
      logout.headers['set-cookie'].find((cookie) =>
        cookie.startsWith(`${AUTH_COOKIE_NAME}=`),
      ),
    ).toMatch(/Path=\//)
    expect((await freshAgent.get('/api/auth/me')).status).toBe(401)
  })

  it('rejects missing CSRF tokens, unauthenticated requests, and expired JWTs', async () => {
    const noCsrf = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@example.test', password: 'password' })
    expect(noCsrf.status).toBe(403)

    expect((await request(app).get('/api/auth/me')).status).toBe(401)

    const expiredToken = jwt.sign(
      { sub: new mongoose.Types.ObjectId().toString(), authVersion: 0 },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' },
    )
    const expiredResponse = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${AUTH_COOKIE_NAME}=${expiredToken}`)
    expect(expiredResponse.status).toBe(401)
  })

  it('isolates anonymous CSRF tokens across clients and rejects missing session cookies', async () => {
    const agentA = testAgent()
    const agentB = testAgent()

    const sessionA = await createCsrfSession(agentA)
    const sessionB = await createCsrfSession(agentB)

    const csrfCookieA = extractCookiePair(sessionA.setCookies, CSRF_COOKIE_NAME)
    const sidCookieA = extractCookieValue(sessionA.setCookies, CSRF_SESSION_COOKIE_NAME)
    const sidCookieB = extractCookiePair(sessionB.setCookies, CSRF_SESSION_COOKIE_NAME)
    const sidValueB = extractCookieValue(sessionB.setCookies, CSRF_SESSION_COOKIE_NAME)

    expect(sidCookieA).toMatch(/^[0-9a-f]{64}$/)
    expect(sidValueB).toMatch(/^[0-9a-f]{64}$/)
    expect(sidCookieA).not.toBe(sidValueB)

    const crossClientResponse = await request(app)
      .post('/api/auth/login')
      .set('Cookie', [csrfCookieA, sidCookieB])
      .set('X-CSRF-Token', sessionA.csrfToken)
      .send({ email: 'user@example.test', password: 'correct-horse-battery' })
    expect(crossClientResponse.status).toBe(403)

    const missingSessionResponse = await request(app)
      .post('/api/auth/login')
      .set('Cookie', [csrfCookieA])
      .set('X-CSRF-Token', sessionA.csrfToken)
      .send({ email: 'user@example.test', password: 'correct-horse-battery' })
    expect(missingSessionResponse.status).toBe(403)
  })

  it('rotates CSRF identity on register, login, and logout', async () => {
    const agent = testAgent()
    const preRegisterCsrf = await createCsrfSession(agent)
    const preRegisterSid = extractCookieValue(
      preRegisterCsrf.setCookies,
      CSRF_SESSION_COOKIE_NAME,
    )
    const email = `rotate-${crypto.randomUUID()}@example.test`

    const registerResponse = await agent
      .post('/api/auth/register')
      .set('X-CSRF-Token', preRegisterCsrf.csrfToken)
      .send({
        name: 'Rotate User',
        email,
        password: 'correct-horse-battery',
      })
    expect(registerResponse.status).toBe(201)
    createdUserIds.add(registerResponse.body.data.user.id)

    expect(isClearedCookie(registerResponse.headers['set-cookie'], CSRF_SESSION_COOKIE_NAME)).toBe(
      true,
    )
    expect(registerResponse.body.data.csrfToken).toBeTruthy()
    expect(registerResponse.body.data.csrfToken).not.toBe(preRegisterCsrf.csrfToken)

    const staleAnonLogout = await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', preRegisterCsrf.csrfToken)
    expect(staleAnonLogout.status).toBe(403)

    const authCsrfToken = registerResponse.body.data.csrfToken
    const logoutResponse = await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', authCsrfToken)
    expect(logoutResponse.status).toBe(200)
    expect(isClearedCookie(logoutResponse.headers['set-cookie'], AUTH_COOKIE_NAME)).toBe(true)

    const postLogoutSid = extractCookieValue(
      logoutResponse.headers['set-cookie'],
      CSRF_SESSION_COOKIE_NAME,
    )
    expect(postLogoutSid).toMatch(/^[0-9a-f]{64}$/)
    expect(postLogoutSid).not.toBe(preRegisterSid)

    const staleAuthLogin = await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', authCsrfToken)
      .send({ email, password: 'correct-horse-battery' })
    expect(staleAuthLogin.status).toBe(403)

    const loginResponse = await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', logoutResponse.body.data.csrfToken)
      .send({ email, password: 'correct-horse-battery' })
    expect(loginResponse.status).toBe(200)
    expect(isClearedCookie(loginResponse.headers['set-cookie'], CSRF_SESSION_COOKIE_NAME)).toBe(
      true,
    )
    expect(loginResponse.body.data.csrfToken).toBeTruthy()

    const finalLogout = await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', loginResponse.body.data.csrfToken)
    expect(finalLogout.status).toBe(200)
  })

  it('returns a login-specific validation message and rejects invalid JWT claims before DB access', async () => {
    const agent = testAgent()
    const csrfToken = await createCsrfToken(agent)
    const invalidLogin = await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'bad-email', password: '' })
    expect(invalidLogin.status).toBe(400)
    expect(invalidLogin.body.message).toBe('Please provide a valid email and password.')

    const findByIdSpy = vi.spyOn(User, 'findById')
    try {
      const invalidTokens = [
        jwt.sign({ sub: '0123456789ab', authVersion: 0 }, process.env.JWT_SECRET),
        jwt.sign({ sub: 12345, authVersion: 0 }, process.env.JWT_SECRET),
        jwt.sign({ sub: 'zzzzzzzzzzzzzzzzzzzzzzzz', authVersion: 0 }, process.env.JWT_SECRET),
        jwt.sign({ authVersion: 0 }, process.env.JWT_SECRET),
        jwt.sign(
          { sub: new mongoose.Types.ObjectId().toString(), authVersion: 0 },
          process.env.JWT_SECRET,
          { notBefore: '10m' },
        ),
      ]

      for (const token of invalidTokens) {
        const response = await request(app)
          .get('/api/auth/me')
          .set('Cookie', `${AUTH_COOKIE_NAME}=${token}`)
        expect(response.status).toBe(401)
        expect(response.body.message).toBe('Authentication required.')
      }

      expect(findByIdSpy).not.toHaveBeenCalled()
    } finally {
      findByIdSpy.mockRestore()
    }
  })

  it('aligns auth cookie Max-Age with JWT exp - iat and rejects invalid JWT_EXPIRES_IN values', async () => {
    expect(parseJwtExpiresInToMs(undefined)).toBe(3600000)
    expect(parseJwtExpiresInToMs('')).toBe(3600000)
    expect(parseJwtExpiresInToMs('15m')).toBe(900000)
    expect(parseJwtExpiresInToMs('1h')).toBe(3600000)
    expect(parseJwtExpiresInToMs('7d')).toBe(604800000)
    expect(() => parseJwtExpiresInToMs('3600')).toThrow()
    expect(() => parseJwtExpiresInToMs('0h')).toThrow()
    expect(() => parseJwtExpiresInToMs('-1h')).toThrow()
    expect(() => parseJwtExpiresInToMs('1.5h')).toThrow()
    expect(() => parseJwtExpiresInToMs('1y')).toThrow()
    expect(() => parseJwtExpiresInToMs('99999999999999999w')).toThrow()

    const agent = testAgent()
    const response = await registerWithAgent(agent)
    expect(response.status).toBe(201)

    const authSetCookie = findSetCookie(response.headers['set-cookie'], AUTH_COOKIE_NAME)
    const maxAgeMatch = /Max-Age=(\d+)/i.exec(authSetCookie)
    expect(maxAgeMatch).not.toBeNull()

    const token = extractCookieValue(response.headers['set-cookie'], AUTH_COOKIE_NAME)
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    expect(decoded.exp - decoded.iat).toBe(Number(maxAgeMatch[1]))
    expect(Number(maxAgeMatch[1]) * 1000).toBe(parseJwtExpiresInToMs(process.env.JWT_EXPIRES_IN))
  })
})

describe('test database isolation guard', () => {
  const baseEnv = {
    MONGODB_URI: 'mongodb://localhost:27017/devtrack',
    MONGODB_TEST_URI: 'mongodb://localhost:27017/devtrack_test',
    JWT_SECRET: 'jwt-secret-value-a',
    CSRF_SECRET: 'csrf-secret-value-b',
  }

  it('fails closed for missing, identical, case-colliding, non-test, or malformed URIs and identical secrets', () => {
    expect(() => assertSafeTestEnvironment({ ...baseEnv, MONGODB_URI: '' })).toThrow()
    expect(() => assertSafeTestEnvironment({ ...baseEnv, MONGODB_TEST_URI: '' })).toThrow()
    expect(() =>
      assertSafeTestEnvironment({ ...baseEnv, MONGODB_TEST_URI: baseEnv.MONGODB_URI }),
    ).toThrow()
    expect(() =>
      assertSafeTestEnvironment({
        ...baseEnv,
        MONGODB_TEST_URI: 'mongodb://localhost:27017/DEVTRACK',
      }),
    ).toThrow()
    expect(() =>
      assertSafeTestEnvironment({
        ...baseEnv,
        MONGODB_TEST_URI: 'mongodb://localhost:27017/devtrack_staging',
      }),
    ).toThrow()
    expect(() =>
      assertSafeTestEnvironment({
        ...baseEnv,
        MONGODB_TEST_URI: 'mongodb://localhost:27017',
      }),
    ).toThrow()
    expect(() =>
      assertSafeTestEnvironment({
        ...baseEnv,
        MONGODB_TEST_URI: 'not-a-valid-uri',
      }),
    ).toThrow()
    expect(() =>
      assertSafeTestEnvironment({
        ...baseEnv,
        CSRF_SECRET: baseEnv.JWT_SECRET,
      }),
    ).toThrow()

    expect(() =>
      assertSafeTestEnvironment({
        ...baseEnv,
        MONGODB_TEST_URI: 'mongodb://host1:27017,host2:27017/devtrack_test?replicaSet=rs0',
      }),
    ).not.toThrow()
  })
})
