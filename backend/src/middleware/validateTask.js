import { TASK_SUBJECTS } from '../config/roles.js'

const PRIORITIES = ['Low', 'Medium', 'High']
const STATUSES = ['Pending', 'Done']
const CATEGORIES = ['Assignment', 'Quiz', 'Project', 'Exam', 'Other']
const MAX_TAGS = 5

// True only for real dates written as YYYY-MM-DD (2026-02-31 is rejected).
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

const isValidTime = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)

// Checks only the fields that were sent. Returns { field: message }.
function checkFields(body) {
  const errors = {}

  if (body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim() === '') {
      errors.title = 'Title is required'
    } else if (body.title.trim().length > 120) {
      errors.title = 'Title must be 120 characters or less'
    }
  }
  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== 'string') {
      errors.description = 'Description must be text'
    } else if (body.description.length > 1000) {
      errors.description = 'Description must be 1000 characters or less'
    }
  }
  if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) {
    errors.priority = 'Priority must be Low, Medium or High'
  }
  if (body.dueDate !== undefined && !isValidDate(body.dueDate)) {
    errors.dueDate = 'Due date must be a real date in the form YYYY-MM-DD'
  }
  if (body.dueTime !== undefined && !isValidTime(body.dueTime)) {
    errors.dueTime = 'Due time must be a time in the form HH:MM, from 00:00 to 23:59'
  }
  if (body.allow_late !== undefined && typeof body.allow_late !== 'boolean') {
    errors.allow_late = 'allow_late must be true or false'
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    errors.status = 'Status must be Pending or Done'
  }
  if (body.category !== undefined && !CATEGORIES.includes(body.category)) {
    errors.category = `Category must be one of: ${CATEGORIES.join(', ')}`
  }
  if (body.subject !== undefined && !TASK_SUBJECTS.includes(body.subject)) {
    errors.subject = `Subject must be one of: ${TASK_SUBJECTS.join(', ')}`
  }
  if (body.tags !== undefined) {
    const isText = (tag) => typeof tag === 'string' && tag.trim() !== '' && tag.trim().length <= 20
    if (!Array.isArray(body.tags) || body.tags.length > MAX_TAGS || !body.tags.every(isText)) {
      errors.tags = `Use up to ${MAX_TAGS} tags with 20 characters or less each`
    }
  }
  if (body.in_progress !== undefined && typeof body.in_progress !== 'boolean') {
    errors.in_progress = 'in_progress must be true or false'
  }
  return errors
}

// Keeps only the columns we know, so nobody can change id or created_at.
function pickTaskFields(body) {
  const task = {}
  if (body.title !== undefined) task.title = body.title.trim()
  if (body.description !== undefined) task.description = (body.description ?? '').trim()
  if (body.priority !== undefined) task.priority = body.priority
  if (body.dueDate !== undefined) task.dueDate = body.dueDate
  if (body.dueTime !== undefined) task.dueTime = body.dueTime
  if (body.allow_late !== undefined) task.allow_late = body.allow_late
  if (body.status !== undefined) task.status = body.status
  if (body.category !== undefined) task.category = body.category
  if (body.subject !== undefined) task.subject = body.subject
  // Tags are saved in small letters and without repeats.
  if (body.tags !== undefined) task.tags = [...new Set(body.tags.map((tag) => tag.trim().toLowerCase()))]
  if (body.in_progress !== undefined) task.in_progress = body.in_progress

  // Keep the fields in agreement: a started task is Pending, a Done task is not in progress.
  if (task.in_progress && task.status === undefined) task.status = 'Pending'
  if (task.status === 'Done') task.in_progress = false
  if (task.status === 'Pending') task.completed_at = null
  return task
}

export function validateId(req, res, next) {
  const id = Number(req.params.id)
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ message: 'The id must be a positive number' })
  }
  next()
}

// POST: title, priority and due date must be present.
export function validateNewTask(req, res, next) {
  const body = req.body ?? {}
  const errors = checkFields(body)
  if (body.title === undefined) errors.title = 'Title is required'
  if (body.priority === undefined) errors.priority = 'Priority is required'
  if (body.dueDate === undefined) errors.dueDate = 'Due date is required'

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Please correct the task details', errors })
  }
  req.task = pickTaskFields(body)
  next()
}

// PUT: any of the fields may be sent, but at least one.
export function validateTaskUpdate(req, res, next) {
  const body = req.body ?? {}
  const errors = checkFields(body)
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Please correct the task details', errors })
  }

  req.task = pickTaskFields(body)
  if (Object.keys(req.task).length === 0) {
    return res.status(400).json({ message: 'Send at least one field to update' })
  }
  next()
}
