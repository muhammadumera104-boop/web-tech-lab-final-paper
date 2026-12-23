import { dayNumber, fullDate, statusOf, weekDay } from '../services/dates.js'
import library from '../assets/photos/library.webp'
import { subjectPhoto } from '../services/subjects.js'
import { CATEGORIES } from '../services/options.js'
import { attention, countBy, dueInNextDays } from '../services/stats.js'
import Banner from './Banner.jsx'
import BarChart from './BarChart.jsx'
import GroupProgress from './GroupProgress.jsx'
import StatisticsCards from './StatisticsCards.jsx'
import SubjectCards from './SubjectCards.jsx'
import TaskList from './TaskList.jsx'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  return hour < 17 ? 'Good afternoon' : 'Good evening'
}

function summary({ missed, late, today }) {
  const parts = [missed && `${missed} missed`, late && `${late} late`, today && `${today} due today`].filter(Boolean)
  return parts.length ? `Your tasks: ${parts.join(', ')}.` : 'Nothing is late or due today.'
}

// Greeting, totals, the five pending tasks that are due first, and an overview beside them.
export default function Dashboard({ user, tasks, onAdd, ...listProps }) {
  const nextTasks = tasks.filter((task) => statusOf(task) === 'Pending').slice(0, 5)
  const ready = !listProps.loading && !listProps.loadError
  const showOverview = ready && tasks.length > 0
  const now = attention(tasks)

  return (
    <>
      <Banner
        photo={user.subject ? subjectPhoto(user.subject) : library}
        title={`${greeting()}, ${user.name}`}
        text={ready ? summary(now) : 'Getting your tasks.'}
      />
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
            emptyText={tasks.length ? 'Every task is done.' : onAdd ? 'Add your first assignment, quiz or project.' : 'Your teachers have not added any tasks.'}
            emptyAction="Add task"
            onEmptyAction={onAdd && (() => onAdd())}
          />
        </section>

        {showOverview && (
          <aside className="overview" aria-label="Overview">
            <section>
              <h2>Right now</h2>
              <ul className="attention">
                {now.missed > 0 && <li className="attention-late"><strong>{now.missed}</strong> missed</li>}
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
      {showOverview && user.role !== 'teacher' && (
        <section className="dashboard-subjects">
          <h2>Subjects</h2>
          <SubjectCards tasks={tasks} />
        </section>
      )}
    </>
  )
}
