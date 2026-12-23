// The only file that talks to the backend API.
// VITE_API_URL is the address of the backend. Every route starts with /api.
const API_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')}/api`

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    // fetch() fails like this when the server is off or there is no internet.
    throw new Error('Cannot reach the server. Check your internet connection and try again.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.message || 'The server could not complete the request.')
    error.fields = data?.errors // messages for single form fields, if any
    throw error
  }
  return data
}

export const getTasks = () => request('/items')
export const createTask = (task) => request('/items', { method: 'POST', body: JSON.stringify(task) })
export const updateTask = (id, changes) =>
  request(`/items/${id}`, { method: 'PUT', body: JSON.stringify(changes) })
export const deleteTask = (id) => request(`/items/${id}`, { method: 'DELETE' })
