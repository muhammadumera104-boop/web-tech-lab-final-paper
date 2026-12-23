import supabase from '../config/supabase.js'

// GET /api/items
export async function getTasks(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('dueDate', { ascending: true })
      .order('id', { ascending: true })
    if (error) throw error

    res.status(200).json(data)
  } catch (error) {
    next(error) // errorHandler sends status 500
  }
}

// GET /api/items/:id
export async function getTaskById(req, res, next) {
  try {
    // maybeSingle() gives null, not an error, when no row matches.
    const { data, error } = await supabase.from('tasks').select('*').eq('id', req.params.id).maybeSingle()
    if (error) throw error
    if (!data) return res.status(404).json({ message: 'Task not found' })

    res.status(200).json(data)
  } catch (error) {
    next(error)
  }
}

// POST /api/items
export async function createTask(req, res, next) {
  try {
    const task = { ...req.task }
    if (task.status === 'Done') task.completed_at = new Date().toISOString()

    const { data, error } = await supabase.from('tasks').insert(task).select().single()
    if (error) throw error

    res.status(201).json(data)
  } catch (error) {
    next(error)
  }
}

// PUT /api/items/:id
export async function updateTask(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('tasks')
      .update(req.task)
      .eq('id', req.params.id)
      .select()
      .maybeSingle()
    if (error) throw error
    if (!data) return res.status(404).json({ message: 'Task not found' })

    // First time Done: remember when. Editing a finished task keeps the old time.
    if (data.status === 'Done' && !data.completed_at) {
      const finished = await supabase
        .from('tasks')
        .update({ completed_at: new Date().toISOString() })
        .eq('id', data.id)
        .select()
        .single()
      if (finished.error) throw finished.error
      return res.status(200).json(finished.data)
    }

    res.status(200).json(data)
  } catch (error) {
    next(error)
  }
}

// DELETE /api/items/:id
export async function deleteTask(req, res, next) {
  try {
    const { data, error } = await supabase.from('tasks').delete().eq('id', req.params.id).select().maybeSingle()
    if (error) throw error
    if (!data) return res.status(404).json({ message: 'Task not found' })

    res.status(200).json({ message: 'Task deleted', task: data })
  } catch (error) {
    next(error)
  }
}
