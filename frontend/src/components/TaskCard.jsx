import { Check, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import TagList from './TagList.jsx'
import { subjectClass } from '../services/subjects.js'
import { dayNumber, dueLabel, fullDate, isLate, monthName } from '../services/dates.js'

const studentsDone = (count) => `${count} ${count === 1 ? 'student' : 'students'} done`

export default function TaskCard({ task, busy, onEdit, onDelete, onToggle }) {
  const done = task.status === 'Done'
  const late = isLate(task)

  return (
    <li className={`task ${done ? 'task-done' : ''} ${subjectClass(task.subject)}`}>
      <time className={late ? 'date-tab date-late' : 'date-tab'} dateTime={task.dueDate} title={fullDate(task.dueDate)}>
        <span className="date-day">{dayNumber(task.dueDate)}</span>
        <span>{monthName(task.dueDate)}</span>
      </time>

      <div className="task-body">
        <h3>{task.title}</h3>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span>
          <span className="subject">{task.subject}</span>
          <span className="due">{task.category}</span>
          <span className={late ? 'due due-late' : 'due'}>{done ? 'Done' : dueLabel(task.dueDate)}</span>
          {task.in_progress && <span className="in-progress">In progress</span>}
          {task.students_done > 0 && <span className="due">{studentsDone(task.students_done)}</span>}
          <TagList tags={task.tags} />
        </div>
      </div>

      <div className="task-actions">
        <button className="button button-status" onClick={() => onToggle(task)} disabled={busy}>
          {done ? <RotateCcw size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
          {busy ? 'Saving...' : done ? 'Mark pending' : 'Mark done'}
        </button>
        {onEdit && (
          <button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit">
            <Pencil size={18} />
          </button>
        )}
        {onDelete && (
          <button
            className="icon-button icon-danger"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </li>
  )
}
