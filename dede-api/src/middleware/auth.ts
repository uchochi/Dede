import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config'

export interface AuthRequest extends Request {
  userId?: string
  telegramId?: number
  authMethod?: string
}

interface JwtPayload {
  userId: string
  telegramId?: number
  authMethod: string
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.slice(7)
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload
    req.userId = decoded.userId
    req.telegramId = decoded.telegramId
    req.authMethod = decoded.authMethod
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
