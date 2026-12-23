import {
  CalendarDays, ChartNoAxesColumn, Columns3, LayoutDashboard, LibraryBig, ListTodo, LogOut, Users, X,
} from 'lucide-react'
import logo from '../assets/logo.svg'
import { TASK_SUBJECTS } from '../services/options.js'
import { subjectClass, subjectPage } from '../services/subjects.js'

const links = [
  { page: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { page: 'tasks', label: 'All tasks', Icon: ListTodo },
  { page: 'board', label: 'Board', Icon: Columns3 },
  { page: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { page: 'analytics', label: 'Analytics', Icon: ChartNoAxesColumn },
  { page: 'accounts', label: 'Accounts', Icon: Users, roles: ['admin'] },
  { page: 'subjects', label: 'Subjects', Icon: LibraryBig, roles: ['student', 'admin'] },
]

export default function Sidebar({ user, onLogout, page, open, onClose }) {
  const link = (name, content, className) => (
    <a key={name} href={`#${name}`} className={className} aria-current={page === name ? 'page' : undefined} onClick={onClose}>
      {content}
    </a>
  )

  return (
    <>
      {open && <div className="backdrop" onClick={onClose} />}
      <aside className={open ? 'sidebar sidebar-open' : 'sidebar'}>
        <div className="brand">
          <img src={logo} alt="" width="36" height="36" />
          <span>Student Task Tracker</span>
          <button className="icon-button close-menu" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Main">
          {links
            .filter(({ roles }) => !roles || roles.includes(user.role))
            .map(({ page: name, label, Icon }) => link(name, <><Icon size={19} aria-hidden="true" />{label}</>, 'nav-link'))}
          {/* A teacher has one subject, so these pages are for students and the admin */}
          {user.role !== 'teacher' && (
            <div className="nav-subjects">
              {TASK_SUBJECTS.map((subject) => link(subjectPage(subject), subject, `nav-subject ${subjectClass(subject)}`))}
            </div>
          )}
        </nav>
        <div className="sidebar-user">
          <p>{user.name}</p>
          <p className="sidebar-email">{user.email}</p>
          <button className="nav-link" onClick={onLogout}>
            <LogOut size={19} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>
    </>
  )
}
