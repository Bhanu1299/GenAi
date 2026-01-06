/**
 * This is a user authentication API route demo.
 * Handle user registration, login, token management, etc.
 */
import { Router, type Request, type Response } from 'express'
import { supabase } from '../lib/supabase.js'

const router = Router()

/**
 * User Register
 * POST /api/auth/register
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const { email, password, name } = req.body

  if (!email || !password || !name) {
    res.status(400).json({ error: 'Email, password, and name are required' })
    return
  }

  try {
    // 1. Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError) {
      res.status(400).json({ error: authError.message })
      return
    }

    if (!authData.user) {
      res.status(500).json({ error: 'Failed to create user' })
      return
    }

    // 2. Create user in public.users table
    const { error: dbError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        name,
        password_hash: 'managed_by_supabase', // Placeholder as we use Supabase Auth
        role: 'developer'
      })

    if (dbError) {
      // If DB insert fails, we might want to clean up auth user, but for now just report error
      console.error('DB Insert Error:', dbError)
      res.status(500).json({ error: 'Failed to create user profile' })
      return
    }

    res.status(201).json({
      success: true,
      user: {
        id: authData.user.id,
        email,
        name,
        role: 'developer'
      },
      token: authData.session?.access_token,
      refresh_token: authData.session?.refresh_token
    })
  } catch (error) {
    console.error('Register Error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

/**
 * User Login
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' })
    return
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      res.status(401).json({ error: error.message })
      return
    }

    // Fetch user profile from public.users
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single()

    res.status(200).json({
      success: true,
      token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: userProfile || { id: data.user.id, email: data.user.email }
    })
  } catch (error) {
    console.error('Login Error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

/**
 * User Logout
 * POST /api/auth/logout
 */
router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  const token = req.headers.authorization?.split(' ')[1]
  
  if (token) {
    await supabase.auth.signOut(token)
  }

  res.status(200).json({ success: true, message: 'Logged out successfully' })
})

export default router
