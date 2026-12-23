import { useState } from 'react'
import { SUBJECTS } from '../services/options.js'
import Modal from './Modal.jsx'
import PasswordInput from './PasswordInput.jsx'

// The admin adds a teacher or a student. The API checks every field.
export default function AccountForm({ onSave, onClose }) {
  const [values, setValues] = useState({ role: 'student', subject: SUBJECTS[0], name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: (event) => {
      const { value } = event.target
      setValues((old) => ({ ...old, [name]: value }))
      setErrors((old) => ({ ...old, [name]: undefined }))
    },
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const message = (name) =>
    errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setSaveError('')
    try {
      await onSave(values)
    } catch (error) {
      setErrors(error.fields ?? {})
      setSaveError(error.message)
      setSaving(false)
    }
  }

  return (
    <Modal labelledBy="account-title" onClose={onClose}>
      <h2 id="account-title">Add account</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field-row">
          <div className="field">
            <label htmlFor="role">Role</label>
            <select {...field('role')}>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>
          {values.role === 'teacher' && (
            <div className="field">
              <label htmlFor="subject">Subject</label>
              <select {...field('subject')}>
                {SUBJECTS.map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
          )}
        </div>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input type="text" autoComplete="off" {...field('name')} />
          {message('name')}
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input type="email" autoComplete="off" {...field('email')} />
          {message('email')}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput autoComplete="new-password" {...field('password')} />
          {message('password')}
        </div>
        {saveError && <p className="form-error" role="alert">{saveError}</p>}
        <div className="form-actions">
          <button type="button" className="button button-plain" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Add account'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
