// All numbers on the dashboard and the analytics page are worked out here from the task list.
import { addDays, isLate, toText, todayText } from './dates.js'

const isDone = (task) => task.status === 'Done'
const inTime = (task) => new Date(task.completed_at) <= new Date(`${task.dueDate}T${task.dueTime}:59`)
const finishedDay = (task) => toText(new Date(task.completed_at))

// [{ name: 'Quiz', total: 3, done: 1 }, ...]
export const countBy = (tasks, field, names) =>
  names.map((name) => {
    const group = tasks.filter((task) => task[field] === name)
    return { name, total: group.length, done: group.filter(isDone).length }
  })

export function attention(tasks) {
  const today = todayText()
  const pending = tasks.filter((task) => !isDone(task) && !task.missed)
  return {
    missed: tasks.filter((task) => task.missed).length,
    late: pending.filter(isLate).length,
    today: pending.filter((task) => task.dueDate === today).length,
    inProgress: pending.filter((task) => task.in_progress).length,
  }
}

// How many pending tasks are due on each of the next days.
export function dueInNextDays(tasks, days) {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(todayText(), i)
    return { date, value: tasks.filter((task) => !isDone(task) && !task.missed && task.dueDate === date).length }
  })
}

export function productivity(tasks, days) {
  const finished = tasks.filter((task) => isDone(task) && task.completed_at)
  const today = todayText()
  const perDay = Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - days + 1)
    return { date, value: finished.filter((task) => finishedDay(task) === date).length }
  })

  // Days in a row with a finished task. Today may still be empty.
  const finishedDays = new Set(finished.map(finishedDay))
  let streak = 0
  let day = finishedDays.has(today) ? today : addDays(today, -1)
  while (finishedDays.has(day)) {
    streak += 1
    day = addDays(day, -1)
  }

  const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : null)
  return {
    perDay,
    streak,
    lastWeek: perDay.slice(-7).reduce((sum, item) => sum + item.value, 0),
    completionRate: percent(tasks.filter(isDone).length, tasks.length),
    onTimeRate: percent(finished.filter(inTime).length, finished.length),
  }
}
