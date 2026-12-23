import { Check, Lightbulb, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import TagList from './TagList.jsx'
import { subjectClass } from '../services/subjects.js'
import { dayNumber, dueLabel, fullDate, isLate, monthName } from '../services/dates.js'

const students = (count, word) => `${count} ${count === 1 ? 'student' : 'students'} ${word}`

export default function TaskCard({ task, busy, onEdit, onDelete, onToggle, onGuide }) {
  const done = task.status === 'Done'
  const late = isLate(task) || task.missed
  const locked = task.closed && !onEdit // students cannot change a closed task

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
          <span className={late ? 'due due-late' : 'due'}>{done ? 'Done' : dueLabel(task)}</span>
          {task.in_progress && <span className="in-progress">In progress</span>}
          {task.allow_late && !done && <span className="due">Late work allowed</span>}
          {task.students_done > 0 && <span className="due">{students(task.students_done, 'done')}</span>}
          {task.students_missed > 0 && <span className="due due-late">{students(task.students_missed, 'missed')}</span>}
          <TagList tags={task.tags} />
        </div>
      </div>

      <div className="task-actions">
        {onGuide && !done && (
          <button className="button button-guide" onClick={() => onGuide(task)} aria-label={`AI guide for ${task.title}`}>
            <Lightbulb size={16} aria-hidden="true" />
            AI guide
          </button>
        )}
        {task.missed && <span className="missed" title="Your teacher does not accept late work for this task">Missed</span>}
        {!locked && (
          <button className="button button-status" onClick={() => onToggle(task)} disabled={busy}>
            {done ? <RotateCcw size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
            {busy ? 'Saving...' : done ? 'Mark pending' : 'Mark done'}
          </button>
        )}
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
