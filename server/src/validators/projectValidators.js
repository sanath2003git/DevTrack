import { body, param, query, validationResult } from 'express-validator'
import { PROJECT_STATUSES } from '../models/Project.js'

const OBJECT_ID_HEX_PATTERN = /^[0-9a-fA-F]{24}$/
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const ISO_DATETIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/

const isValidOptionalDescription = (value) => {
  if (value === null) {
    return true
  }

  return typeof value === 'string' && value.trim().length <= 1000
}

const isValidOptionalDeadline = (value) => {
  if (value === null || value === '') {
    return true
  }

  if (typeof value !== 'string') {
    return false
  }

  const trimmed = value.trim()

  if (trimmed === '') {
    return true
  }

  const dateOnlyMatch = DATE_ONLY_PATTERN.exec(trimmed)

  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1])
    const month = Number(dateOnlyMatch[2])
    const day = Number(dateOnlyMatch[3])
    const parsed = new Date(Date.UTC(year, month - 1, day))

    return (
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day
    )
  }

  if (!ISO_DATETIME_PATTERN.test(trimmed)) {
    return false
  }

  return !Number.isNaN(Date.parse(trimmed))
}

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

const statusRule = (field) =>
  field
    .isString()
    .trim()
    .isIn(PROJECT_STATUSES)
    .withMessage('Project status must be Active, On Hold, Completed, or Archived.')

export const projectIdValidation = [
  param('id')
    .isString()
    .matches(OBJECT_ID_HEX_PATTERN)
    .withMessage('Invalid project ID.'),
  createValidationErrorHandler('Invalid project ID.'),
]

export const listProjectsValidation = [
  statusRule(query('status').optional({ values: 'falsy' })),
  query('search')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query must not exceed 100 characters.'),
  createValidationErrorHandler('Invalid project query parameters.'),
]

export const createProjectValidation = [
  body('name')
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Project name must be between 2 and 100 characters.'),
  body('description')
    .optional()
    .custom(isValidOptionalDescription)
    .withMessage('Project description must not exceed 1000 characters.')
    .customSanitizer((value) => (typeof value === 'string' ? value.trim() : value)),
  statusRule(body('status').optional({ values: 'falsy' })),
  body('deadline')
    .optional()
    .custom(isValidOptionalDeadline)
    .withMessage('Deadline must be a valid date.'),
  createValidationErrorHandler('Please provide valid project details.'),
]

export const updateProjectValidation = [
  param('id')
    .isString()
    .matches(OBJECT_ID_HEX_PATTERN)
    .withMessage('Invalid project ID.'),
  body('name')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Project name must be between 2 and 100 characters.'),
  body('description')
    .optional()
    .custom(isValidOptionalDescription)
    .withMessage('Project description must not exceed 1000 characters.')
    .customSanitizer((value) => (typeof value === 'string' ? value.trim() : value)),
  statusRule(body('status').optional()),
  body('deadline')
    .optional()
    .custom(isValidOptionalDeadline)
    .withMessage('Deadline must be a valid date.'),
  createValidationErrorHandler('Please provide valid project details.'),
]
