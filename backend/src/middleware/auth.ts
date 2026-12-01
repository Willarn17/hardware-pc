import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../lib/errors'
import { verifyToken } from '../services/auth.service'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : null
  if (!token) return next(new AppError(401, 'UNAUTHORIZED', 'Inicia sesión para continuar'))

  const userId = verifyToken(token)
  if (!userId) return next(new AppError(401, 'UNAUTHORIZED', 'La sesión expiró, inicia sesión de nuevo'))

  req.userId = userId
  next()
}