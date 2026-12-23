import { useCallback, useEffect, useState } from 'react'
import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'
import LoadState from './LoadState.jsx'
import TaskForm from './TaskForm.jsx'
import GuideDialog from './GuideDialog.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import Notification from './Notification.jsx'
import AccountsPage from '../pages/AccountsPage.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import SubjectPage from '../pages/SubjectPage.jsx'
import SubjectsPage from '../pages/SubjectsPage.jsx'
import TasksPage from '../pages/TasksPage.jsx'
import BoardPage from '../pages/BoardPage.jsx'
import CalendarPage from '../pages/CalendarPage.jsx'
import AnalyticsPage from '../pages/AnalyticsPage.jsx'
import { subjectFromPage } from '../services/subjects.js'
import { applyTheme, currentTheme } from '../services/theme.js'
import * as taskService from '../services/taskService.js'

const pages = {
  dashboard: { title: 'Dashboard', Page: DashboardPage },
  tasks: { title: 'All tasks', Page: TasksPage },
  board: { title: 'Board', Page: BoardPage },
  calendar: { title: 'Calendar', Page: CalendarPage },
  analytics: { title: 'Analytics', Page: AnalyticsPage },
  accounts: { title: 'Accounts', Page: AccountsPage, roles: ['admin'] },
  subjects: { title: 'Subjects', Page: SubjectsPage, roles: ['student', 'admin'] },
}

// The page name is kept in the address (#tasks), so a refresh stays on it.
function pageFromAddress(user) {
  const name = window.location.hash.slice(1)
  if (subjectFromPage(name) && user.role !== 'teacher') return name // #subject/physics
  const allowed = Object.hasOwn(pages, name) && (!pages[name].roles || pages[name].roles.includes(user.role))
  return allowed ? name : 'dashboard'
}

const byDueDate = (a, b) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id

// The app after login. Buttons depend on the role, and the API checks every action again.
export default function Tracker({ user, onLogout }) {
  const canManage = user.role !== 'student' // students only change their own status
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [page, setPage] = useState(() => pageFromAddress(user))
  const [menuOpen, setMenuOpen] = useState(false)
  const [formTask, setFormTask] = useState(null) // null: closed, {}: new task, task: edit
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [guideTask, setGuideTask] = useState(null) // task of the open AI guide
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
    const onAddressChange = () => setPage(pageFromAddress(user))
    window.addEventListener('hashchange', onAddressChange)
    return () => window.removeEventListener('hashchange', onAddressChange)
  }, [user])

  // Create or update. TaskForm shows the error if this throws.
  async function saveTask(values) {
    if (formTask.id) {
      const saved = await taskService.updateTask(formTask.id, values)
      setTasks((old) => old.map((task) => (task.id === saved.id ? { ...task, ...saved } : task)).sort(byDueDate))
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
      setTasks((old) => old.map((item) => (item.id === saved.id ? { ...item, ...saved } : item)))
      notify('success', message)
    } catch (error) {
      notify('error', error.message)
      if (error.status === 403) loadTasks() // the due time passed while the page was open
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
    user,
    tasks,
    loading,
    loadError,
    busyId,
    onRetry: loadTasks,
    // Without these actions the pages do not show the buttons.
    onAdd: canManage ? (startValues = {}) => setFormTask(startValues) : undefined,
    onEdit: canManage ? setFormTask : undefined,
    onDelete: canManage ? setTaskToDelete : undefined,
    onToggle: toggleStatus,
    onGuide: user.ai_guide ? setGuideTask : undefined,
    onChange: changeTask,
    notify,
  }
  const subject = subjectFromPage(page)
  const { title, Page } = subject ? { title: subject, Page: SubjectPage } : pages[page]
  // These pages show loading and errors by themselves.
  const waiting = (loading || loadError) && !subject && !['dashboard', 'tasks', 'accounts'].includes(page)

  return (
    <div className="app">
      <Sidebar user={user} onLogout={onLogout} page={page} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main">
        <Header
          title={title}
          theme={theme}
          onTheme={switchTheme}
          onMenu={() => setMenuOpen(true)}
          onAdd={canManage && page !== 'accounts' ? () => setFormTask(subject ? { subject } : {}) : undefined}
        />
        <main className="content">
          {waiting ? <LoadState loading={loading} loadError={loadError} onRetry={loadTasks} /> : <Page key={page} subject={subject} {...pageProps} />}
        </main>
      </div>

      {formTask && <TaskForm task={formTask} chooseSubject={user.role === 'admin'} onSave={saveTask} onClose={() => setFormTask(null)} />}
      {guideTask && <GuideDialog task={guideTask} onClose={() => setGuideTask(null)} />}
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
