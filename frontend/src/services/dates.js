// Dates arrive as text like "2026-12-25". Adding a time makes the browser
// read them as local dates, so the day never shifts.
export const toDate = (text) => new Date(`${text}T00:00:00`)

// Date object back to text like "2026-12-25"
export function toText(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const todayText = () => toText(new Date())

export function addDays(text, days) {
  const date = toDate(text)
  date.setDate(date.getDate() + days)
  return toText(date)
}

export const dayNumber = (text) => toDate(text).getDate()
export const monthName = (text) => toDate(text).toLocaleDateString('en-GB', { month: 'short' })
export const weekDay = (text) => toDate(text).toLocaleDateString('en-GB', { weekday: 'short' })
export const fullDate = (text) =>
  toDate(text).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// "17:00" becomes "5:00 PM"
export const clockTime = (time) =>
  new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

// "Due today, 5:00 PM", "Due in 3 days", "2 days late", "Closed 21 Dec, 5:00 PM"
export function dueLabel(task) {
  const time = clockTime(task.dueTime)
  if (task.missed) return `Closed ${dayNumber(task.dueDate)} ${monthName(task.dueDate)}, ${time}`

  const days = Math.round((toDate(task.dueDate) - toDate(todayText())) / 86400000)
  if (days < 0) return days === -1 ? '1 day late' : `${-days} days late`
  if (task.past_due) return `Late since ${time}`
  if (days === 0) return `Due today, ${time}`
  if (days === 1) return `Due tomorrow, ${time}`
  return `Due in ${days} days`
}

// The API works out past_due and missed with the clock of the school.
// Late: the time is over, but the task can still be finished. Missed: it is closed.
export const isLate = (task) => task.status === 'Pending' && task.past_due && !task.missed
export const statusOf = (task) => (task.missed ? 'Missed' : task.status)
