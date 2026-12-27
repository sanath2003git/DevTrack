import { rateLimit } from 'express-rate-limit'

const createAuthRateLimit = (message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler(_req, res) {
      res.status(429).json({
        success: false,
        message,
      })
    },
  })

export const loginRateLimit = createAuthRateLimit(
  'Too many login attempts. Please try again later.',
)

export const registerRateLimit = createAuthRateLimit(
  'Too many registration attempts. Please try again later.',
)
