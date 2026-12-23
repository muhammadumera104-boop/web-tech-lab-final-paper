import { dayNumber, fullDate, weekDay } from '../services/dates.js'
import { CATEGORIES } from '../services/options.js'
import { attention, countBy, dueInNextDays } from '../services/stats.js'
import BarChart from './BarChart.jsx'
import GroupProgress from './GroupProgress.jsx'
import StatisticsCards from './StatisticsCards.jsx'
import TaskList from './TaskList.jsx'

// Totals, the five pending tasks that are due first, and an overview beside them.
export default function Dashboard({ tasks, onAdd, ...listProps }) {
  const nextTasks = tasks.filter((task) => task.status === 'Pending').slice(0, 5)
  const ready = !listProps.loading && !listProps.loadError
  const showOverview = ready && tasks.length > 0
  const now = attention(tasks)

  return (
    <>
      {ready && <StatisticsCards tasks={tasks} />}
      <div className={showOverview ? 'dashboard-grid' : undefined}>
        <section>
          <div className="section-head">
            <h2>Due next</h2>
            {showOverview && <a href="#tasks">See all tasks</a>}
          </div>
          <TaskList
            {...listProps}
            tasks={nextTasks}
            emptyTitle={tasks.length ? 'Nothing pending' : 'No tasks yet'}
            emptyText={tasks.length ? 'Every task is done.' : 'Add your first assignment, quiz or project.'}
            emptyAction="Add task"
            onEmptyAction={() => onAdd()}
          />
        </section>

        {showOverview && (
          <aside className="overview" aria-label="Overview">
            <section>
              <h2>Right now</h2>
              <ul className="attention">
                <li className={now.late ? 'attention-late' : undefined}><strong>{now.late}</strong> late</li>
                <li><strong>{now.today}</strong> due today</li>
                <li><strong>{now.inProgress}</strong> in progress</li>
              </ul>
              <a href="#board">Open the board</a>
            </section>
            <section>
              <h2>Due in the next 7 days</h2>
              <BarChart
                label="Pending tasks due in the next 7 days"
                items={dueInNextDays(tasks, 7).map(({ date, value }) => ({
                  label: `${weekDay(date)}\n${dayNumber(date)}`,
                  value,
                  title: `${fullDate(date)}: ${value} due`,
                }))}
              />
              <a href="#calendar">Open the calendar</a>
            </section>
            <section>
              <h2>Categories</h2>
              <GroupProgress groups={countBy(tasks, 'category', CATEGORIES).filter((group) => group.total > 0)} />
              <a href="#analytics">See analytics</a>
            </section>
          </aside>
        )}
      </div>
    </>
  )
}
