import { Pencil } from 'lucide-react'
import { dueLabel, isLate } from '../services/dates.js'
import TagList from './TagList.jsx'

export default function BoardCard({ task, busy, columns, column, onEdit, onMove, onDragStart, onDragEnd }) {
  const late = isLate(task)
  return (
    <li
      className={busy ? 'board-card board-card-busy' : 'board-card'}
      draggable={!busy}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', String(task.id)) // Firefox needs this
        onDragStart(task)
      }}
      onDragEnd={onDragEnd}
    >
      <div className="board-card-head">
        <h3>{task.title}</h3>
        <button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit">
          <Pencil size={16} />
        </button>
      </div>
      <div className="task-meta">
        <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
        <span className="due">{task.category}</span>
        {task.status === 'Pending' && <span className={late ? 'due due-late' : 'due'}>{dueLabel(task.dueDate)}</span>}
      </div>
      <TagList tags={task.tags} />
      {/* The same move without dragging, for phones and keyboards */}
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
    </li>
  )
}
