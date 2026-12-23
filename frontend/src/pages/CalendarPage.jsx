import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import TaskList from '../components/TaskList.jsx'
import { subjectClass } from '../services/subjects.js'
import { addDays, dayNumber, fullDate, isLate, toDate, toText, todayText } from '../services/dates.js'

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// All days to draw for a month: full weeks, starting on Monday.
function daysToShow(firstDay) {
  const start = toDate(firstDay)
  const before = (start.getDay() + 6) % 7 // days of the last month in the first week
  const inMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
  const cells = Math.ceil((before + inMonth) / 7) * 7
  return Array.from({ length: cells }, (_, i) => addDays(firstDay, i - before))
}

const firstOfMonth = (day) => `${day.slice(0, 7)}-01`

export default function CalendarPage({ tasks, onAdd, ...listProps }) {
  const today = todayText()
  const [month, setMonth] = useState(firstOfMonth(today)) // first day of the visible month
  const [selected, setSelected] = useState(today)

  function changeMonth(step) {
    const date = toDate(month)
    date.setMonth(date.getMonth() + step)
    setMonth(toText(date))
    setSelected(toText(date))
  }

  function select(day) {
    setSelected(day)
    setMonth(firstOfMonth(day))
  }

  const dueOn = (day) => tasks.filter((task) => task.dueDate === day)
  const selectedTasks = dueOn(selected)

  return (
    <>
      <div className="calendar-head">
        <h2 aria-live="polite">{toDate(month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
        <button className="icon-button" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={20} /></button>
        <button className="button button-plain" onClick={() => select(today)}>Today</button>
        <button className="icon-button" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={20} /></button>
      </div>

      <div className="calendar">
        {weekDays.map((name) => <div key={name} className="calendar-weekday">{name}</div>)}
        {daysToShow(month).map((day) => {
          const due = dueOn(day)
          const classes = ['calendar-day']
          if (!day.startsWith(month.slice(0, 7))) classes.push('calendar-other')
          if (day === today) classes.push('calendar-today')
          return (
            <button
              key={day}
              className={classes.join(' ')}
              aria-pressed={day === selected}
              aria-label={`${fullDate(day)}, ${due.length} ${due.length === 1 ? 'task' : 'tasks'}`}
              onClick={() => select(day)}
            >
              <span className="calendar-number">{dayNumber(day)}</span>
              {due.slice(0, 2).map((task) => (
                <span
                  key={task.id}
                  className={`calendar-task ${subjectClass(task.subject)} ${task.status === 'Done' ? 'calendar-done' : isLate(task) || task.missed ? 'calendar-late' : ''}`}
                >
                  {task.title}
                </span>
              ))}
              {due.length > 2 && <span className="calendar-more">{due.length - 2} more</span>}
              {due.length > 0 && <span className="calendar-dot" aria-hidden="true">{due.length}</span>}
            </button>
          )
        })}
      </div>

      <div className="section-head">
        <h2>{fullDate(selected)}</h2>
        {onAdd && (
          <button className="button button-plain" onClick={() => onAdd({ dueDate: selected })}>
            <Plus size={18} aria-hidden="true" />
            Add for this day
          </button>
        )}
      </div>
      {selectedTasks.length > 0 ? (
        <TaskList {...listProps} tasks={selectedTasks} />
      ) : (
        <p className="page-note">Nothing is due on this day.</p>
      )}
    </>
  )
}
