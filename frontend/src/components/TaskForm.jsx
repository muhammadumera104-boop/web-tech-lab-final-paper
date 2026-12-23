import { useState } from 'react'
import { todayText } from '../services/dates.js'
import { CATEGORIES, TASK_SUBJECTS } from '../services/options.js'
import Modal from './Modal.jsx'

// "physics, lab" becomes ['physics', 'lab']
const splitTags = (text) => text.split(',').map((tag) => tag.trim()).filter(Boolean)

function validate(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Enter a title'
  else if (values.title.trim().length > 120) errors.title = 'Use 120 characters or less'
  if (values.description.length > 1000) errors.description = 'Use 1000 characters or less'
  if (!values.priority) errors.priority = 'Choose a priority'
  if (!values.dueDate) errors.dueDate = 'Choose a due date'
  if (!values.dueTime) errors.dueTime = 'Choose a due time'
  const tags = splitTags(values.tags)
  if (tags.length > 5) errors.tags = 'Use 5 tags or less'
  else if (tags.some((tag) => tag.length > 20)) errors.tags = 'Use 20 characters or less for each tag'
  return errors
}

// Used for both adding and editing. When the task has an id, the form is pre-filled.
export default function TaskForm({ task, chooseSubject, onSave, onClose }) {
  const editing = Boolean(task.id)
  const [values, setValues] = useState({
    title: task.title ?? '',
    description: task.description ?? '',
    priority: task.priority ?? '',
    dueDate: task.dueDate ?? '',
    dueTime: task.dueTime ?? '23:59',
    allow_late: task.allow_late ?? false,
    category: task.category ?? 'Other',
    tags: (task.tags ?? []).join(', '),
    subject: task.subject ?? 'General', // the API ignores this for teachers
    status: task.status ?? 'Pending',
  })
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    const { name, type, checked } = event.target
    const value = type === 'checkbox' ? checked : event.target.value
    setValues((old) => ({ ...old, [name]: value }))
    setErrors((old) => ({ ...old, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    setSaveError('')
    try {
      await onSave({ ...values, tags: splitTags(values.tags) })
    } catch (error) {
      setErrors(error.fields ?? {})
      setSaveError(error.message)
      setSaving(false)
    }
  }

  // Shared settings that connect a field to its error message.
  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const message = (name) =>
    errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>

  return (
    <Modal labelledBy="form-title" onClose={onClose}>
      <h2 id="form-title">{editing ? 'Edit task' : 'Add task'}</h2>
      {/* noValidate: we show our own messages instead of the browser's */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input type="text" autoFocus placeholder="Physics lab report" {...field('title')} />
          {message('title')}
        </div>

        <div className="field">
          <label htmlFor="description">Description <span className="optional">(optional)</span></label>
          <textarea rows="3" {...field('description')} />
          {message('description')}
        </div>

        {chooseSubject && (
          <div className="field">
            <label htmlFor="subject">Subject</label>
            <select {...field('subject')}>
              {TASK_SUBJECTS.map((name) => <option key={name}>{name}</option>)}
            </select>
            {message('subject')}
          </div>
        )}

        <div className="field-row">
          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select {...field('priority')}>
              <option value="" disabled>Choose</option>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            {message('priority')}
          </div>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select {...field('category')}>
              {CATEGORIES.map((name) => <option key={name}>{name}</option>)}
            </select>
            {message('category')}
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="dueDate">Due date</label>
            <input type="date" min={editing ? undefined : todayText()} {...field('dueDate')} />
            {message('dueDate')}
          </div>
          <div className="field">
            <label htmlFor="dueTime">Due time</label>
            <input type="time" {...field('dueTime')} />
            {message('dueTime')}
          </div>
        </div>

        <div className="field check">
          <input type="checkbox" id="allow_late" name="allow_late" checked={values.allow_late} onChange={handleChange} aria-describedby="late-help" />
          <label htmlFor="allow_late">Allow late work</label>
          <p id="late-help">
            {values.allow_late
              ? 'Students can still finish the task after the due time.'
              : 'Students who are not done at the due time get Missed.'}
          </p>
        </div>

        <div className="field">
          <label htmlFor="tags">Tags <span className="optional">(optional)</span></label>
          <input type="text" placeholder="physics, lab" {...field('tags')} />
          {message('tags')}
        </div>

        {editing && (
          <div className="field">
            <label htmlFor="status">Status</label>
            <select {...field('status')}>
              <option>Pending</option>
              <option>Done</option>
            </select>
          </div>
        )}

        {saveError && <p className="form-error" role="alert">{saveError}</p>}

        <div className="form-actions">
          <button type="button" className="button button-plain" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>
            {saving ? 'Saving...' : editing ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
