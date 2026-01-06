import { Router, type Request, type Response } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/:id/execute', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user
  const { id } = req.params
  const { inputs } = req.body

  // 1. Get workflow
  const { data: workflow, error } = await supabase
    .from('workflows')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !workflow) {
    return res.status(404).json({ error: 'Workflow not found' })
  }

  // 2. Create execution record
  const { data: execution, error: execError } = await supabase
    .from('executions')
    .insert({
      workflow_id: id,
      status: 'running',
      inputs: inputs || {},
      started_at: new Date()
    })
    .select()
    .single()

  if (execError) {
    return res.status(500).json({ error: execError.message })
  }

  // 3. Trigger execution
  try {
    // TODO: Implement actual LangChain execution here
    // For now, we mock the result
    const outputs = { 
      result: "This is a mock response from the GenAI workflow.",
      processed_inputs: inputs
    } 
    
    await supabase
      .from('executions')
      .update({
        status: 'completed',
        outputs,
        completed_at: new Date(),
        duration_ms: Math.floor(Math.random() * 500) // Mock duration
      })
      .eq('id', execution.id)

    res.json({ ...execution, status: 'completed', outputs })
  } catch (err: any) {
    await supabase
      .from('executions')
      .update({
        status: 'failed',
        outputs: { error: err.message },
        completed_at: new Date()
      })
      .eq('id', execution.id)
      
    res.status(500).json({ error: err.message })
  }
})

export default router
