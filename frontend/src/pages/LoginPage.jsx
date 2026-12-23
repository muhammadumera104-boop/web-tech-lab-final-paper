import { useState } from 'react'
import { Check } from 'lucide-react'
import photo from '../assets/photos/login.webp'
import logo from '../assets/logo.svg'
import PasswordInput from '../components/PasswordInput.jsx'
import * as api from '../services/taskService.js'

const roles = {
  student: {
    label: 'Student',
    title: 'See what is due and tick off your own work.',
    can: ['Tasks from every subject in one list', 'Your own board, calendar and progress', 'Only you can change your status'],
  },
  teacher: {
    label: 'Teacher',
    title: 'Give tasks to your class in your subject.',
    can: ['Add, edit and delete tasks of your subject', 'See how many students have finished', 'Other subjects stay with their teachers'],
  },
  admin: {
    label: 'Admin',
    title: 'Look after every subject and every account.',
    can: ['Manage the tasks of all subjects', 'Add teachers and students', 'Remove accounts that are not needed'],
  },
}

export default function LoginPage({ message, onLogin }) {
  const [role, setRole] = useState('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(message)
  const [busy, setBusy] = useState(false)
  const { label, title, can } = roles[role]

  async function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim() || !password) return setError('Enter your email and password')
    setBusy(true)
    setError('')
    try {
      onLogin(await api.login({ email, password, role }))
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <section className="login-side">
        <img className="login-photo" src={photo} alt="" />
        <div className="brand">
          <img src={logo} alt="" width="34" height="34" />
          <span>Student Task Tracker</span>
        </div>
        <div className="login-about" key={role}>
          <p className="login-title">{title}</p>
          <ul>
            {can.map((text) => (
              <li key={text}><Check size={20} aria-hidden="true" />{text}</li>
            ))}
          </ul>
        </div>
      </section>

      <main className="login-main">
        <form onSubmit={handleSubmit} noValidate>
          <h1>Log in</h1>
          <fieldset className="role-tabs">
            <legend>I am a</legend>
            {Object.entries(roles).map(([name, item]) => (
              <label key={name}>
                <input
                  type="radio"
                  name="role"
                  value={name}
                  checked={role === name}
                  onChange={() => {
                    setRole(name)
                    setError('')
                  }}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </fieldset>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="button button-primary login-button" disabled={busy}>
            {busy ? 'Logging in...' : `Log in as ${label.toLowerCase()}`}
          </button>
          <p className="login-help">No account or forgot the password? Ask the admin.</p>
        </form>
      </main>
    </div>
  )
}
