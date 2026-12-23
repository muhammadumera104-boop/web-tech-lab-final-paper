import { NotebookPen } from 'lucide-react'
import LoadState from './LoadState.jsx'
import TaskCard from './TaskCard.jsx'

// Shows one of four states: loading, error, empty, or the tasks.
export default function TaskList({
  tasks, loading, loadError, busyId, onRetry, onEdit, onDelete, onToggle, onGuide,
  emptyTitle, emptyText, emptyAction, onEmptyAction,
}) {
  if (loading || loadError) return <LoadState loading={loading} loadError={loadError} onRetry={onRetry} />

  if (tasks.length === 0) {
    return (
      <div className="state">
        <NotebookPen size={34} aria-hidden="true" />
        <p className="state-title">{emptyTitle}</p>
        <p>{emptyText}</p>
        {onEmptyAction && <button className="button button-plain" onClick={onEmptyAction}>{emptyAction}</button>}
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
          onGuide={onGuide}
        />
      ))}
    </ul>
  )
}
