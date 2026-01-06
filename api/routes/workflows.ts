import { Router, type Request, type Response } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

// Get all workflows for user
router.get('/', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user
  
  const { data, error } = await supabase
    .from('workflows')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  res.json(data)
})

// Create workflow
router.post('/', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user
  const { name, description, config, is_public } = req.body

  const { data, error } = await supabase
    .from('workflows')
    .insert({
      user_id: user.id,
      name,
      description,
      config: config || {},
      is_public: is_public || false,
      status: 'draft'
    })
    .select()
    .single()

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  res.status(201).json(data)
})

// Get single workflow
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user
  const { id } = req.params

  const { data, error } = await supabase
    .from('workflows')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error) {
    return res.status(404).json({ error: 'Workflow not found' })
  }

  res.json(data)
})

// Update workflow
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user
  const { id } = req.params
  const updates = req.body

  // Prevent updating user_id or id
  delete updates.user_id
  delete updates.id

  const { data, error } = await supabase
    .from('workflows')
    .update({ ...updates, updated_at: new Date() })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  res.json(data)
})

// Delete workflow
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user
  const { id } = req.params

  const { error } = await supabase
    .from('workflows')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  res.status(204).send()
})

export default router
