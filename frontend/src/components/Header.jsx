import { Menu, Moon, Plus, Sun } from 'lucide-react'

export default function Header({ title, theme, onMenu, onAdd, onTheme }) {
  return (
    <header className="header">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <h1>{title}</h1>
      <button
        className="icon-button"
        onClick={onTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      {onAdd && (
        <button className="button button-primary" onClick={onAdd}>
          <Plus size={18} aria-hidden="true" />
          Add task
        </button>
      )}
    </header>
  )
}
