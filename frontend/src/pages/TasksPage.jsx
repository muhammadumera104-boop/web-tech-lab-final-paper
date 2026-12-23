import { useState } from 'react'
import SearchBar from '../components/SearchBar.jsx'
import TaskFilters from '../components/TaskFilters.jsx'
import TaskList from '../components/TaskList.jsx'

export default function TasksPage({ tasks, onAdd, ...listProps }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')

  // Search and both filters work together.
  const visibleTasks = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(search.trim().toLowerCase()) &&
      (status === 'All' || task.status === status) &&
      (priority === 'All' || task.priority === priority),
  )

  function clearFilters() {
    setSearch('')
    setStatus('All')
    setPriority('All')
  }

  return (
    <>
      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} />
        <TaskFilters status={status} priority={priority} onStatus={setStatus} onPriority={setPriority} />
      </div>
      {!listProps.loading && !listProps.loadError && tasks.length > 0 && (
        <p className="result-count" aria-live="polite">
          Showing {visibleTasks.length} of {tasks.length} tasks
        </p>
      )}
      <TaskList
        {...listProps}
        tasks={visibleTasks}
        emptyTitle={tasks.length ? 'No tasks match' : 'No tasks yet'}
        emptyText={
          tasks.length ? 'Try another title or remove the filters.' : 'Add your first assignment, quiz or project.'
        }
        emptyAction={tasks.length ? 'Clear search and filters' : 'Add task'}
        onEmptyAction={tasks.length ? clearFilters : onAdd}
      />
    </>
  )
}
