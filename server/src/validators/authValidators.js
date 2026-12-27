import { body, validationResult } from 'express-validator'

const createValidationErrorHandler = (message) => (req, res, next) => {
  const result = validationResult(req)

  if (!result.isEmpty()) {
    return res.status(400).json({
      success: false,
      message,
      errors: result.array().map(({ path, msg }) => ({ field: path, message: msg })),
    })
  }

  return next()
}

export const registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email address is required.')
    .normalizeEmail(),
  body('password')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters.')
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 bytes.'),
  createValidationErrorHandler('Please provide valid registration details.'),
]

export const loginValidation = [
  body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required.'),
  createValidationErrorHandler('Please provide a valid email and password.'),
]
