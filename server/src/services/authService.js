import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { getJwtSecret } from '../middleware/authMiddleware.js'

const PASSWORD_HASH_ROUNDS = 12

const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})

const createAuthToken = (user) =>
  jwt.sign(
    { sub: user.id, authVersion: user.authVersion },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' },
  )

export const registerUser = async ({ name, email, password }) => {
  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS)
  const user = await User.create({ name, email, password: passwordHash })
  const userWithAuthVersion = await User.findById(user.id).select('+authVersion')

  return {
    user: toPublicUser(userWithAuthVersion),
    token: createAuthToken(userWithAuthVersion),
  }
}

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password +authVersion')

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return null
  }

  return {
    user: toPublicUser(user),
    token: createAuthToken(user),
  }
}

export const getCurrentUser = (user) => toPublicUser(user)

export const invalidateUserSession = async (userId) => {
  await User.updateOne({ _id: userId }, { $inc: { authVersion: 1 } })
}
