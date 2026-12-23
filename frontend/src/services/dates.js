// Dates arrive as text like "2026-12-25". Adding a time makes the browser
// read them as local dates, so the day never shifts.
const toDate = (text) => new Date(`${text}T00:00:00`)

export function todayText() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export const dayNumber = (text) => toDate(text).getDate()
export const monthName = (text) => toDate(text).toLocaleDateString('en-GB', { month: 'short' })
export const fullDate = (text) =>
  toDate(text).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// "Due today", "Due in 3 days", "2 days late"
export function dueLabel(text) {
  const days = Math.round((toDate(text) - toDate(todayText())) / 86400000)
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  if (days > 1) return `Due in ${days} days`
  return days === -1 ? '1 day late' : `${-days} days late`
}

export const isLate = (task) => task.status === 'Pending' && task.dueDate < todayText()
