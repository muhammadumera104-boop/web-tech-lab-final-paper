import { CATEGORIES, PRIORITIES, STATUSES } from '../services/options.js'

function Choice({ label, value, options, onChange }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  )
}

export default function TaskFilters({ filters, tags, sortNames, onChange }) {
  const choice = (name) => ({ value: filters[name], onChange: (value) => onChange(name, value) })
  return (
    <div className="filters">
      <Choice label="Status" options={['All', ...STATUSES]} {...choice('status')} />
      <Choice label="Priority" options={['All', ...PRIORITIES]} {...choice('priority')} />
      <Choice label="Category" options={['All', ...CATEGORIES]} {...choice('category')} />
      <Choice label="Tag" options={['All', ...tags]} {...choice('tag')} />
      <Choice label="Sort by" options={sortNames} {...choice('sort')} />
    </div>
  )
}
