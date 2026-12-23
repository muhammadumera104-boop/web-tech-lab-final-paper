import { CalendarDays, ChartNoAxesColumn, Columns3, LayoutDashboard, ListTodo, X } from 'lucide-react'
import logo from '../assets/logo.svg'

const links = [
  { page: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { page: 'tasks', label: 'All tasks', Icon: ListTodo },
  { page: 'board', label: 'Board', Icon: Columns3 },
  { page: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { page: 'analytics', label: 'Analytics', Icon: ChartNoAxesColumn },
]

export default function Sidebar({ page, open, onClose }) {
  return (
    <>
      {open && <div className="backdrop" onClick={onClose} />}
      <aside className={open ? 'sidebar sidebar-open' : 'sidebar'}>
        <div className="brand">
          <img src={logo} alt="" width="34" height="34" />
          <span>Student Task Tracker</span>
          <button className="icon-button close-menu" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Main">
          {links.map(({ page: name, label, Icon }) => (
            <a
              key={name}
              href={`#${name}`}
              className="nav-link"
              aria-current={page === name ? 'page' : undefined}
              onClick={onClose}
            >
              <Icon size={19} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
        <p className="sidebar-note">Web Tech Lab final project</p>
      </aside>
    </>
  )
}
