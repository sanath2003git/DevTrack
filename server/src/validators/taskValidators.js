import { body, param, query, validationResult } from 'express-validator'
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js'

const OBJECT_ID_HEX_PATTERN = /^[0-9a-fA-F]{24}$/
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const ISO_DATETIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/
const SORT_FIELDS = ['createdAt', 'dueDate', 'updatedAt']
const SORT_ORDERS = ['asc', 'desc']

const isValidOptionalDescription = (value) => {
  if (value === null) {
    return true
  }

  return typeof value === 'string' && value.trim().length <= 2000
}

const isValidOptionalDate = (value) => {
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
    .isIn(TASK_STATUSES)
    .withMessage('Task status must be Todo, In Progress, In Review, or Completed.')

const priorityRule = (field) =>
  field
    .isString()
    .trim()
    .isIn(TASK_PRIORITIES)
    .withMessage('Task priority must be Low, Medium, High, or Urgent.')

export const taskIdValidation = [
  param('id')
    .isString()
    .matches(OBJECT_ID_HEX_PATTERN)
    .withMessage('Invalid task ID.'),
  createValidationErrorHandler('Invalid task ID.'),
]

export const listTasksValidation = [
  query('project')
    .optional({ values: 'falsy' })
    .isString()
    .matches(OBJECT_ID_HEX_PATTERN)
    .withMessage('Invalid project ID.'),
  statusRule(query('status').optional({ values: 'falsy' })),
  priorityRule(query('priority').optional({ values: 'falsy' })),
  query('overdue')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isIn(['true', 'false'])
    .withMessage('Overdue filter must be true or false.'),
  query('search')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query must not exceed 100 characters.'),
  query('sortBy')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isIn(SORT_FIELDS)
    .withMessage('Sort field must be createdAt, dueDate, or updatedAt.'),
  query('sortOrder')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isIn(SORT_ORDERS)
    .withMessage('Sort order must be asc or desc.'),
  createValidationErrorHandler('Invalid task query parameters.'),
]

export const createTaskValidation = [
  body('title')
    .isString()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Task title must be between 2 and 150 characters.'),
  body('project')
    .isString()
    .matches(OBJECT_ID_HEX_PATTERN)
    .withMessage('Valid project ID is required.'),
  body('description')
    .optional()
    .custom(isValidOptionalDescription)
    .withMessage('Task description must not exceed 2000 characters.')
    .customSanitizer((value) => (typeof value === 'string' ? value.trim() : value)),
  statusRule(body('status').optional({ values: 'falsy' })),
  priorityRule(body('priority').optional({ values: 'falsy' })),
  body('dueDate')
    .optional()
    .custom(isValidOptionalDate)
    .withMessage('Due date must be a valid date.'),
  createValidationErrorHandler('Please provide valid task details.'),
]

export const updateTaskValidation = [
  param('id')
    .isString()
    .matches(OBJECT_ID_HEX_PATTERN)
    .withMessage('Invalid task ID.'),
  body('title')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Task title must be between 2 and 150 characters.'),
  body('description')
    .optional()
    .custom(isValidOptionalDescription)
    .withMessage('Task description must not exceed 2000 characters.')
    .customSanitizer((value) => (typeof value === 'string' ? value.trim() : value)),
  statusRule(body('status').optional()),
  priorityRule(body('priority').optional()),
  body('dueDate')
    .optional()
    .custom(isValidOptionalDate)
    .withMessage('Due date must be a valid date.'),
  createValidationErrorHandler('Please provide valid task details.'),
]

export const updateTaskStatusValidation = [
  param('id')
    .isString()
    .matches(OBJECT_ID_HEX_PATTERN)
    .withMessage('Invalid task ID.'),
  statusRule(body('status')),
  createValidationErrorHandler('Please provide a valid task status.'),
]
