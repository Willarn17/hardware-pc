import { asyncHandler } from '../middleware/http'
import { getSyncStatus, runSync } from '../services/sync.service'

export const run = asyncHandler(async (_req, res) => {
  res.json(await runSync('manual'))
})

export const status = asyncHandler(async (_req, res) => {
  res.json(await getSyncStatus())
})
