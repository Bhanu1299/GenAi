import type { Request, Response, NextFunction } from 'express'
import { supabase } from '../lib/supabase.js'

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' })
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token' })
    }

    // Attach user to request
    (req as any).user = user
    next()
  } catch (error) {
    console.error('Auth Middleware Error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}
