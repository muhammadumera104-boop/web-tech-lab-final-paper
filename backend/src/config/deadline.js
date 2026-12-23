// Every deadline uses the clock of the school, whatever time a student's own device shows.
const TIME_ZONE = 'Asia/Karachi'

// Now, written like a deadline: "2026-12-23 14:05". Swedish dates have exactly this form.
const schoolNow = () =>
  new Date().toLocaleString('sv-SE', { timeZone: TIME_ZONE, dateStyle: 'short', timeStyle: 'short' })

// The database sends the time with seconds: "23:59:00"
export const shortTime = (time) => time.slice(0, 5)

export const isPastDue = (task) => schoolNow() > `${task.dueDate} ${shortTime(task.dueTime)}`

// Closed: the time is over and the teacher does not accept late work.
export const isClosed = (task) => isPastDue(task) && !task.allow_late
