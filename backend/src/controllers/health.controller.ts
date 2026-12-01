import type { Request, Response } from 'express'
import { amazonProvider } from '../providers/amazon'

export function health(_req: Request, res: Response) {
  res.json({
    status: 'ok',
    provider: amazonProvider.name,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  })
}
