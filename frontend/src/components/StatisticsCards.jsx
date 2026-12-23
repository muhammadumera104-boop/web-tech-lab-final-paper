export default function StatisticsCards({ tasks }) {
  const total = tasks.length
  const done = tasks.filter((task) => task.status === 'Done').length
  const pending = total - done
  const percent = total ? Math.round((done / total) * 100) : 0

  return (
    <section className="stats" aria-label="Task totals">
      <div className="stat stat-pending">
        <span className="stat-number">{pending}</span>
        <span>{pending === 1 ? 'task' : 'tasks'} pending</span>
      </div>
      <div className="stat">
        <span className="stat-number">{done}</span>
        <span>completed</span>
      </div>
      <div className="stat">
        <span className="stat-number">{total}</span>
        <span>total</span>
      </div>
      <div className="stat-progress">
        <progress value={done} max={total || 1} aria-label="Completed tasks" />
        <span>{percent}% of your tasks are done</span>
      </div>
    </section>
  )
}
