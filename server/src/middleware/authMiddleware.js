import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { AUTH_COOKIE_NAME } from '../utils/authCookie.js'

const OBJECT_ID_HEX_PATTERN = /^[0-9a-fA-F]{24}$/
const JWT_ERROR_NAMES = new Set([
  'JsonWebTokenError',
  'TokenExpiredError',
  'NotBeforeError',
])

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    const error = new Error('JWT_SECRET is not configured.')
    error.status = 500
    throw error
  }

  if (process.env.CSRF_SECRET && secret === process.env.CSRF_SECRET) {
    const error = new Error('JWT_SECRET must be distinct from CSRF_SECRET.')
    error.status = 500
    throw error
  }

  return secret
}

export const authenticateUser = async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME]

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    })
  }

  try {
    const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] })

    if (
      typeof payload !== 'object' ||
      payload === null ||
      typeof payload.sub !== 'string' ||
      !OBJECT_ID_HEX_PATTERN.test(payload.sub) ||
      !Number.isInteger(payload.authVersion)
    ) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    const user = await User.findById(payload.sub).select('+authVersion')

    if (!user || user.authVersion !== payload.authVersion) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    req.user = user
    return next()
  } catch (error) {
    if (JWT_ERROR_NAMES.has(error.name)) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    return next(error)
  }
}

export { getJwtSecret }
