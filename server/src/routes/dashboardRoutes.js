import { Router } from 'express'
import { getDashboardStatsHandler } from '../controllers/dashboardController.js'
import { authenticateUser } from '../middleware/authMiddleware.js'

const router = Router()

router.use(authenticateUser)
router.get('/stats', getDashboardStatsHandler)

export default router
