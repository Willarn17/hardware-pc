import { asyncHandler } from '../middleware/http'
import { getDashboardStats } from '../services/product.service'

export const get = asyncHandler(async (_req, res) => {
  res.json(await getDashboardStats())
})
