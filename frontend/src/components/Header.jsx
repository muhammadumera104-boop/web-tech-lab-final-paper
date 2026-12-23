import { Menu, Plus } from 'lucide-react'

export default function Header({ title, onMenu, onAdd }) {
  return (
    <header className="header">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <h1>{title}</h1>
      <button className="button button-primary" onClick={onAdd}>
        <Plus size={18} aria-hidden="true" />
        Add task
      </button>
    </header>
  )
}
