import { CATEGORIES, PRIORITIES, STATUSES, TASK_SUBJECTS } from '../services/options.js'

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

export default function TaskFilters({ showSubject, filters, tags, sortNames, onChange }) {
  const choice = (name) => ({ value: filters[name], onChange: (value) => onChange(name, value) })
  return (
    <div className={showSubject ? 'filters filters-six' : 'filters'}>
      <Choice label="Status" options={['All', ...STATUSES]} {...choice('status')} />
      <Choice label="Priority" options={['All', ...PRIORITIES]} {...choice('priority')} />
      <Choice label="Category" options={['All', ...CATEGORIES]} {...choice('category')} />
      <Choice label="Tag" options={['All', ...tags]} {...choice('tag')} />
      {showSubject && <Choice label="Subject" options={['All', ...TASK_SUBJECTS]} {...choice('subject')} />}
      <Choice label="Sort by" options={sortNames} {...choice('sort')} />
    </div>
  )
}
