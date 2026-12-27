import { Router } from 'express'
import {
  createTaskHandler,
  deleteTaskHandler,
  getTaskHandler,
  listTasksHandler,
  updateTaskHandler,
  updateTaskStatusHandler,
} from '../controllers/taskController.js'
import { authenticateUser } from '../middleware/authMiddleware.js'
import { doubleCsrfProtection } from '../middleware/csrfProtection.js'
import {
  createTaskValidation,
  listTasksValidation,
  taskIdValidation,
  updateTaskStatusValidation,
  updateTaskValidation,
} from '../validators/taskValidators.js'

const router = Router()

router.use(authenticateUser)

router.get('/', listTasksValidation, listTasksHandler)
router.post('/', doubleCsrfProtection, createTaskValidation, createTaskHandler)
router.get('/:id', taskIdValidation, getTaskHandler)
router.put('/:id', doubleCsrfProtection, updateTaskValidation, updateTaskHandler)
router.patch(
  '/:id/status',
  doubleCsrfProtection,
  updateTaskStatusValidation,
  updateTaskStatusHandler,
)
router.delete('/:id', doubleCsrfProtection, taskIdValidation, deleteTaskHandler)

export default router
