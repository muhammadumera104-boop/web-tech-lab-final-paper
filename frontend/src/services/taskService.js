// The only file that talks to the backend API.
// VITE_API_URL is the address of the backend. Every route starts with /api.
import { getToken } from './session.js'

const API_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')}/api`

// App.jsx sets what happens when the login has ended.
let loginEnded = () => {}
export const onLoginEnded = (action) => {
  loginEnded = action
}

async function request(path, options = {}) {
  const token = getToken()
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      ...options,
    })
  } catch {
    // fetch() fails like this when the server is off or there is no internet.
    throw new Error('Cannot reach the server. Check your internet connection and try again.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.message || 'The server could not complete the request.')
    error.status = response.status
    if (response.status === 401 && token) loginEnded(error.message)
    error.fields = data?.errors // messages for single form fields, if any
    throw error
  }
  return data
}

export const login = (details) => request('/auth/login', { method: 'POST', body: JSON.stringify(details) })
export const getMe = () => request('/auth/me')

export const getTasks = () => request('/items')
export const createTask = (task) => request('/items', { method: 'POST', body: JSON.stringify(task) })
export const updateTask = (id, changes) =>
  request(`/items/${id}`, { method: 'PUT', body: JSON.stringify(changes) })
export const deleteTask = (id) => request(`/items/${id}`, { method: 'DELETE' })

// AI guide: earlier is the talk so far, [{ question, answer }]
export const askGuide = (id, question, earlier) =>
  request(`/items/${id}/guide`, { method: 'POST', body: JSON.stringify({ question, earlier }) })

// Accounts: admin only
export const getUsers = () => request('/users')
export const createUser = (user) => request('/users', { method: 'POST', body: JSON.stringify(user) })
export const deleteUser = (id) => request(`/users/${id}`, { method: 'DELETE' })
