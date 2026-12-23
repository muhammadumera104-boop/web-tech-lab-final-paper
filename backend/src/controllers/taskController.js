import supabase from '../config/supabase.js'

const NOT_FOUND = { message: 'Task not found' }
const NOT_YOUR_SUBJECT = { message: 'You can only manage tasks of your own subject' }

const isStudent = (user) => user?.role === 'student'
// Teachers work only inside their own subject.
const isOtherSubject = (user, task) => user?.role === 'teacher' && task.subject !== user.subject

async function findTask(id) {
  // maybeSingle() gives null, not an error, when no row matches.
  const { data, error } = await supabase.from('tasks').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

// Puts a student's own status in place of the teacher's status.
const withProgress = (task, progress) => ({
  ...task,
  status: progress?.status ?? 'Pending',
  in_progress: progress?.in_progress ?? false,
  completed_at: progress?.completed_at ?? null,
})

// Students get their own status. Teachers and the admin get how many students are done.
async function addProgress(tasks, user) {
  if (!user) return tasks
  let query = supabase.from('task_progress').select('*')
  query = isStudent(user) ? query.eq('student_id', user.id) : query.eq('status', 'Done')
  const { data, error } = await query
  if (error) throw error

  if (isStudent(user)) {
    return tasks.map((task) => withProgress(task, data.find((row) => row.task_id === task.id)))
  }
  return tasks.map((task) => ({ ...task, students_done: data.filter((row) => row.task_id === task.id).length }))
}

// GET /api/items
export async function getTasks(req, res, next) {
  try {
    let query = supabase
      .from('tasks')
      .select('*')
      .order('dueDate', { ascending: true })
      .order('id', { ascending: true })
    if (req.user?.role === 'teacher') query = query.eq('subject', req.user.subject)
    const { data, error } = await query
    if (error) throw error

    res.status(200).json(await addProgress(data, req.user))
  } catch (error) {
    next(error) // errorHandler sends status 500
  }
}

// GET /api/items/:id
export async function getTaskById(req, res, next) {
  try {
    const task = await findTask(req.params.id)
    if (!task) return res.status(404).json(NOT_FOUND)
    if (isOtherSubject(req.user, task)) return res.status(403).json(NOT_YOUR_SUBJECT)

    const [result] = await addProgress([task], req.user)
    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}

// POST /api/items
export async function createTask(req, res, next) {
  try {
    const task = { ...req.task, created_by: req.user.id }
    if (req.user.role === 'teacher') task.subject = req.user.subject // never taken from the request
    if (task.status === 'Done') task.completed_at = new Date().toISOString()

    const { data, error } = await supabase.from('tasks').insert(task).select().single()
    if (error) throw error

    res.status(201).json(data)
  } catch (error) {
    next(error)
  }
}

// A student changes only the row with their own id in task_progress.
async function saveProgress(req, res, task) {
  const { status, in_progress, completed_at, ...other } = req.task
  if (Object.keys(other).length > 0) {
    return res.status(403).json({ message: 'Students can only change their own status' })
  }

  const { data: old, error: readError } = await supabase
    .from('task_progress')
    .select('*')
    .eq('task_id', task.id)
    .eq('student_id', req.user.id)
    .maybeSingle()
  if (readError) throw readError

  const row = { ...withProgress({}, old), task_id: task.id, student_id: req.user.id }
  if (status !== undefined) row.status = status
  if (in_progress !== undefined) row.in_progress = in_progress
  if (completed_at !== undefined) row.completed_at = completed_at
  if (row.status === 'Done') row.in_progress = false
  if (row.status === 'Done' && !row.completed_at) row.completed_at = new Date().toISOString()

  const { data, error } = await supabase.from('task_progress').upsert(row).select().single()
  if (error) throw error
  res.status(200).json(withProgress(task, data))
}

// PUT /api/items/:id
export async function updateTask(req, res, next) {
  try {
    const old = await findTask(req.params.id)
    if (!old) return res.status(404).json(NOT_FOUND)
    if (isStudent(req.user)) return await saveProgress(req, res, old)
    if (isOtherSubject(req.user, old)) return res.status(403).json(NOT_YOUR_SUBJECT)

    const changes = { ...req.task }
    if (req.user.role === 'teacher') delete changes.subject // a teacher cannot move a task away
    // First time Done: remember when. Editing a finished task keeps the old time.
    if (changes.status === 'Done' && !old.completed_at) changes.completed_at = new Date().toISOString()
    if (Object.keys(changes).length === 0) return res.status(200).json(old)

    const { data, error } = await supabase.from('tasks').update(changes).eq('id', old.id).select().maybeSingle()
    if (error) throw error
    if (!data) return res.status(404).json(NOT_FOUND)

    res.status(200).json(data)
  } catch (error) {
    next(error)
  }
}

// DELETE /api/items/:id
export async function deleteTask(req, res, next) {
  try {
    const task = await findTask(req.params.id)
    if (!task) return res.status(404).json(NOT_FOUND)
    if (isOtherSubject(req.user, task)) return res.status(403).json(NOT_YOUR_SUBJECT)

    const { error } = await supabase.from('tasks').delete().eq('id', task.id)
    if (error) throw error

    res.status(200).json({ message: 'Task deleted', task })
  } catch (error) {
    next(error)
  }
}
