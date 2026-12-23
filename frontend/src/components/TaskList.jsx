import { CloudOff, NotebookPen } from 'lucide-react'
import TaskCard from './TaskCard.jsx'

// Shows one of four states: loading, error, empty, or the tasks.
export default function TaskList({
  tasks, loading, loadError, busyId, onRetry, onEdit, onDelete, onToggle,
  emptyTitle, emptyText, emptyAction, onEmptyAction,
}) {
  if (loading) {
    return (
      <div className="state" role="status">
        <span className="spinner" aria-hidden="true" />
        <p className="state-title">Loading...</p>
        <p>The server can take up to a minute to wake up.</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="state state-error" role="alert">
        <CloudOff size={34} aria-hidden="true" />
        <p className="state-title">Your tasks could not be loaded</p>
        <p>{loadError}</p>
        <button className="button button-primary" onClick={onRetry}>Try again</button>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="state">
        <NotebookPen size={34} aria-hidden="true" />
        <p className="state-title">{emptyTitle}</p>
        <p>{emptyText}</p>
        <button className="button button-plain" onClick={onEmptyAction}>{emptyAction}</button>
      </div>
    )
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          busy={busyId === task.id}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      ))}
    </ul>
  )
}
