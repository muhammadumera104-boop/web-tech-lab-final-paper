import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Sidebar from './components/Sidebar.jsx'
import LoadState from './components/LoadState.jsx'
import TaskForm from './components/TaskForm.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import Notification from './components/Notification.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import BoardPage from './pages/BoardPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import AnalyticsPage from './pages/AnalyticsPage.jsx'
import { applyTheme, currentTheme } from './services/theme.js'
import * as taskService from './services/taskService.js'

const pages = {
  dashboard: { title: 'Dashboard', Page: DashboardPage },
  tasks: { title: 'All tasks', Page: TasksPage },
  board: { title: 'Board', Page: BoardPage },
  calendar: { title: 'Calendar', Page: CalendarPage },
  analytics: { title: 'Analytics', Page: AnalyticsPage },
}

// The page name is kept in the address (#tasks), so a refresh stays on it.
function pageFromAddress() {
  const name = window.location.hash.slice(1)
  return Object.hasOwn(pages, name) ? name : 'dashboard'
}

const byDueDate = (a, b) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id

export default function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [page, setPage] = useState(pageFromAddress)
  const [menuOpen, setMenuOpen] = useState(false)
  const [formTask, setFormTask] = useState(null) // null: closed, {}: new task, task: edit
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [busyId, setBusyId] = useState(null) // task whose status is being saved
  const [notification, setNotification] = useState(null)
  const [theme, setTheme] = useState(currentTheme)

  const notify = (type, text) => setNotification({ type, text, id: Date.now() })
  const closeNotification = useCallback(() => setNotification(null), [])

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      setTasks(await taskService.getTasks())
    } catch (error) {
      setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  useEffect(() => {
    const onAddressChange = () => setPage(pageFromAddress())
    window.addEventListener('hashchange', onAddressChange)
    return () => window.removeEventListener('hashchange', onAddressChange)
  }, [])

  // Create or update. TaskForm shows the error if this throws.
  async function saveTask(values) {
    if (formTask.id) {
      const saved = await taskService.updateTask(formTask.id, values)
      setTasks((old) => old.map((task) => (task.id === saved.id ? saved : task)).sort(byDueDate))
      notify('success', 'Task updated')
    } else {
      const saved = await taskService.createTask(values)
      setTasks((old) => [...old, saved].sort(byDueDate))
      notify('success', 'Task added')
    }
    setFormTask(null)
  }

  // Saves a small change, such as a new status, without opening the form.
  async function changeTask(task, changes, message) {
    setBusyId(task.id)
    try {
      const saved = await taskService.updateTask(task.id, changes)
      setTasks((old) => old.map((item) => (item.id === saved.id ? saved : item)))
      notify('success', message)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setBusyId(null)
    }
  }

  function toggleStatus(task) {
    const status = task.status === 'Done' ? 'Pending' : 'Done'
    return changeTask(task, { status }, `Task marked ${status}`)
  }

  function switchTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  async function confirmDelete() {
    try {
      await taskService.deleteTask(taskToDelete.id)
      setTasks((old) => old.filter((task) => task.id !== taskToDelete.id))
      notify('success', 'Task deleted')
    } catch (error) {
      notify('error', error.message)
    } finally {
      setTaskToDelete(null)
    }
  }

  const pageProps = {
    tasks,
    loading,
    loadError,
    busyId,
    onRetry: loadTasks,
    onAdd: (startValues = {}) => setFormTask(startValues),
    onEdit: setFormTask,
    onDelete: setTaskToDelete,
    onToggle: toggleStatus,
    onChange: changeTask,
    notify,
  }
  const { title, Page } = pages[page]
  // The first two pages show loading and errors inside their own list.
  const waiting = (loading || loadError) && page !== 'dashboard' && page !== 'tasks'

  return (
    <div className="app">
      <Sidebar page={page} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main">
        <Header
          title={title}
          theme={theme}
          onTheme={switchTheme}
          onMenu={() => setMenuOpen(true)}
          onAdd={() => setFormTask({})}
        />
        <main className="content">
          {waiting ? <LoadState loading={loading} loadError={loadError} onRetry={loadTasks} /> : <Page {...pageProps} />}
        </main>
      </div>

      {formTask && <TaskForm task={formTask} onSave={saveTask} onClose={() => setFormTask(null)} />}
      {taskToDelete && (
        <ConfirmDialog
          title="Delete this task?"
          text={`"${taskToDelete.title}" will be removed permanently.`}
          onConfirm={confirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
      {notification && (
        <Notification
          key={notification.id}
          type={notification.type}
          text={notification.text}
          onClose={closeNotification}
        />
      )}
    </div>
  )
}
