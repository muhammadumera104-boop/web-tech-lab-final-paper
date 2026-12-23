import StatisticsCards from './StatisticsCards.jsx'
import TaskList from './TaskList.jsx'

// Shows the totals and the five pending tasks that are due first.
export default function Dashboard({ tasks, onAdd, ...listProps }) {
  const nextTasks = tasks.filter((task) => task.status === 'Pending').slice(0, 5)
  const ready = !listProps.loading && !listProps.loadError

  return (
    <>
      {ready && <StatisticsCards tasks={tasks} />}
      <div className="section-head">
        <h2>Due next</h2>
        {ready && tasks.length > 0 && <a href="#tasks">See all tasks</a>}
      </div>
      <TaskList
        {...listProps}
        tasks={nextTasks}
        emptyTitle={tasks.length ? 'Nothing pending' : 'No tasks yet'}
        emptyText={tasks.length ? 'Every task is done.' : 'Add your first assignment, quiz or project.'}
        emptyAction="Add task"
        onEmptyAction={onAdd}
      />
    </>
  )
}
