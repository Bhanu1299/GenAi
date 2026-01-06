import { Router, type Request, type Response } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/dashboard', requireAuth, async (req: Request, res: Response) => {
  const user = (req as any).user

  try {
    // Get total workflows
    const { count: workflowCount, error: wfError } = await supabase
      .from('workflows')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)

    if (wfError) throw wfError

    // Get all user's workflows IDs to filter executions
    const { data: workflows, error: wfsError } = await supabase
      .from('workflows')
      .select('id')
      .eq('user_id', user.id)
      
    if (wfsError) throw wfsError

    const workflowIds = workflows?.map(w => w.id) || []
    
    let executionCount = 0
    let successRate = 0
    
    if (workflowIds.length > 0) {
      const { count: execCount, error: execError } = await supabase
        .from('executions')
        .select('*', { count: 'exact', head: true })
        .in('workflow_id', workflowIds)
      
      if (execError) throw execError
      executionCount = execCount || 0
      
      const { count: successCount, error: succError } = await supabase
        .from('executions')
        .select('*', { count: 'exact', head: true })
        .in('workflow_id', workflowIds)
        .eq('status', 'completed')
        
      if (succError) throw succError
        
      successRate = executionCount > 0 ? ((successCount || 0) / executionCount) * 100 : 0
    }

    res.json({
      workflows: workflowCount || 0,
      executions: executionCount,
      successRate: Math.round(successRate),
      avgResponseTime: 145 // Mock for now, would aggregate duration_ms
    })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

export default router
