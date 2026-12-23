import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <Search size={18} aria-hidden="true" />
      <input
        type="search"
        placeholder="Search by title"
        aria-label="Search tasks by title"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
