import { Router } from 'express'
import {
  archiveProjectHandler,
  createProjectHandler,
  getProjectHandler,
  listProjectsHandler,
  updateProjectHandler,
} from '../controllers/projectController.js'
import { authenticateUser } from '../middleware/authMiddleware.js'
import { doubleCsrfProtection } from '../middleware/csrfProtection.js'
import {
  createProjectValidation,
  listProjectsValidation,
  projectIdValidation,
  updateProjectValidation,
} from '../validators/projectValidators.js'

const router = Router()

router.use(authenticateUser)

router.get('/', listProjectsValidation, listProjectsHandler)
router.post('/', doubleCsrfProtection, createProjectValidation, createProjectHandler)
router.get('/:id', projectIdValidation, getProjectHandler)
router.put('/:id', doubleCsrfProtection, updateProjectValidation, updateProjectHandler)
router.delete('/:id', doubleCsrfProtection, projectIdValidation, archiveProjectHandler)

export default router
