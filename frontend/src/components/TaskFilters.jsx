export default function TaskFilters({ status, priority, onStatus, onPriority }) {
  return (
    <div className="filters">
      <label>
        Status
        <select value={status} onChange={(event) => onStatus(event.target.value)}>
          <option>All</option>
          <option>Pending</option>
          <option>Done</option>
        </select>
      </label>
      <label>
        Priority
        <select value={priority} onChange={(event) => onPriority(event.target.value)}>
          <option>All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </label>
    </div>
  )
}
