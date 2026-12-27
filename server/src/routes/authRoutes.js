import { Router } from 'express'
import { authenticateUser } from '../middleware/authMiddleware.js'
import { doubleCsrfProtection } from '../middleware/csrfProtection.js'
import { loginRateLimit, registerRateLimit } from '../middleware/authRateLimit.js'
import {
  currentUser,
  getCsrfToken,
  login,
  logout,
  register,
} from '../controllers/authController.js'
import { loginValidation, registerValidation } from '../validators/authValidators.js'

const router = Router()

router.get('/csrf', getCsrfToken)
router.post(
  '/register',
  registerRateLimit,
  doubleCsrfProtection,
  registerValidation,
  register,
)
router.post(
  '/login',
  loginRateLimit,
  doubleCsrfProtection,
  loginValidation,
  login,
)
router.post('/logout', authenticateUser, doubleCsrfProtection, logout)
router.get('/me', authenticateUser, currentUser)

export default router
