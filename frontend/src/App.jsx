import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Sidebar from './components/Sidebar.jsx'
import TaskForm from './components/TaskForm.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import Notification from './components/Notification.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import * as taskService from './services/taskService.js'

// The page name is kept in the address (#tasks), so a refresh stays on it.
const pageFromAddress = () => (window.location.hash === '#tasks' ? 'tasks' : 'dashboard')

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

  async function toggleStatus(task) {
    setBusyId(task.id)
    try {
      const status = task.status === 'Done' ? 'Pending' : 'Done'
      const saved = await taskService.updateTask(task.id, { status })
      setTasks((old) => old.map((item) => (item.id === saved.id ? saved : item)))
      notify('success', `Task marked ${status}`)
    } catch (error) {
      notify('error', error.message)
    } finally {
      setBusyId(null)
    }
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
    onAdd: () => setFormTask({}),
    onEdit: setFormTask,
    onDelete: setTaskToDelete,
    onToggle: toggleStatus,
  }

  return (
    <div className="app">
      <Sidebar page={page} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main">
        <Header
          title={page === 'tasks' ? 'All tasks' : 'Dashboard'}
          onMenu={() => setMenuOpen(true)}
          onAdd={() => setFormTask({})}
        />
        <main className="content">
          {page === 'tasks' ? <TasksPage {...pageProps} /> : <DashboardPage {...pageProps} />}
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
