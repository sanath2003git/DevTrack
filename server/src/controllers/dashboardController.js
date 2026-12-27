import { getDashboardStats } from '../services/dashboardService.js'

export const getDashboardStatsHandler = async (req, res, next) => {
  try {
    const data = await getDashboardStats(req.user.id)
    return res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully.',
      data,
    })
  } catch (error) {
    return next(error)
  }
}
