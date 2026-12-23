import { useState } from 'react'
import { Download } from 'lucide-react'
import Pagination from '../components/Pagination.jsx'
import SearchBar from '../components/SearchBar.jsx'
import TaskFilters from '../components/TaskFilters.jsx'
import TaskList from '../components/TaskList.jsx'
import { statusOf, todayText } from '../services/dates.js'
import { downloadCsv } from '../services/exportCsv.js'
import { PRIORITIES, STATUSES } from '../services/options.js'

const byDueDate = (a, b) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id
const sorters = {
  'Due date': byDueDate,
  'Newest first': (a, b) => b.id - a.id,
  'Highest priority': (a, b) =>
    PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority) || byDueDate(a, b),
  'Title A to Z': (a, b) => a.title.localeCompare(b.title),
}

const noFilters = { search: '', status: 'All', priority: 'All', category: 'All', tag: 'All', subject: 'All' }

export default function TasksPage({ user, tasks, onAdd, notify, ...listProps }) {
  const [filters, setFilters] = useState({ ...noFilters, sort: 'Due date' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const allTags = [...new Set(tasks.flatMap((task) => task.tags))].sort()
  // The chosen tag can disappear when its last task is edited or deleted.
  const tag = allTags.includes(filters.tag) ? filters.tag : 'All'

  // Search and all filters work together, then the result is sorted.
  const found = tasks
    .filter(
      (task) =>
        task.title.toLowerCase().includes(filters.search.trim().toLowerCase()) &&
        (filters.status === 'All' || statusOf(task) === filters.status) &&
        (filters.priority === 'All' || task.priority === filters.priority) &&
        (filters.category === 'All' || task.category === filters.category) &&
        (filters.subject === 'All' || task.subject === filters.subject) &&
        (tag === 'All' || task.tags.includes(tag)),
    )
    .sort(sorters[filters.sort])

  const pages = Math.max(1, Math.ceil(found.length / pageSize))
  const currentPage = Math.min(page, pages) // a delete can empty the last page
  const start = (currentPage - 1) * pageSize

  function changeFilter(name, value) {
    setFilters((old) => ({ ...old, [name]: value }))
    setPage(1)
  }

  function exportTasks() {
    downloadCsv(found, `tasks-${todayText()}.csv`)
    notify('success', `${found.length} ${found.length === 1 ? 'task' : 'tasks'} exported`)
  }

  const ready = !listProps.loading && !listProps.loadError

  return (
    <>
      <div className="toolbar">
        <SearchBar value={filters.search} onChange={(value) => changeFilter('search', value)} />
        <button className="button button-plain" onClick={exportTasks} disabled={!ready || found.length === 0}>
          <Download size={18} aria-hidden="true" />
          Export CSV
        </button>
      </div>
      <TaskFilters
        showSubject={user.role !== 'teacher'} // a teacher has only one subject
        statuses={user.role === 'student' ? [...STATUSES, 'Missed'] : STATUSES}
        filters={{ ...filters, tag }}
        tags={allTags}
        sortNames={Object.keys(sorters)}
        onChange={changeFilter}
      />
      {ready && tasks.length > 0 && (
        <p className="result-count" aria-live="polite">
          Showing {found.length} of {tasks.length} tasks
        </p>
      )}
      <TaskList
        {...listProps}
        tasks={found.slice(start, start + pageSize)}
        emptyTitle={tasks.length ? 'No tasks match' : 'No tasks yet'}
        emptyText={
          tasks.length ? 'Try another title or remove the filters.' : onAdd ? 'Add your first assignment, quiz or project.' : 'Your teachers have not added any tasks.'
        }
        emptyAction={tasks.length ? 'Clear search and filters' : 'Add task'}
        onEmptyAction={tasks.length ? () => setFilters((old) => ({ ...old, ...noFilters })) : onAdd && (() => onAdd())}
      />
      {ready && found.length > 5 && (
        <Pagination
          page={currentPage}
          pages={pages}
          pageSize={pageSize}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      )}
    </>
  )
}
