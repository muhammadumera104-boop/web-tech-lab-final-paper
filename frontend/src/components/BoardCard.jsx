import { Pencil } from 'lucide-react'
import { dueLabel, isLate } from '../services/dates.js'
import { subjectClass } from '../services/subjects.js'
import TagList from './TagList.jsx'

export default function BoardCard({ task, busy, columns, column, onEdit, onMove, onDragStart, onDragEnd }) {
  const late = isLate(task) || task.missed
  const locked = task.closed && !onEdit // students cannot move a closed task
  return (
    <li
      className={`board-card ${busy ? 'board-card-busy' : ''} ${subjectClass(task.subject)}`}
      draggable={!busy && !locked}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', String(task.id)) // Firefox needs this
        onDragStart(task)
      }}
      onDragEnd={onDragEnd}
    >
      <div className="board-card-head">
        <h3>{task.title}</h3>
        {onEdit && (
          <button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit">
            <Pencil size={16} />
          </button>
        )}
      </div>
      <div className="task-meta">
        <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
        <span className="subject">{task.subject}</span>
        <span className="due">{task.category}</span>
        {task.status === 'Pending' && <span className={late ? 'due due-late' : 'due'}>{dueLabel(task)}</span>}
      </div>
      <TagList tags={task.tags} />
      {/* The same move without dragging, for phones and keyboards */}
      {!locked && (
        <label className="board-move">
          Column
          <select
            value={column}
            disabled={busy}
            onChange={(event) => onMove(task, event.target.value)}
            aria-label={`Column of ${task.title}`}
          >
            {columns.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
      )}
    </li>
  )
}
