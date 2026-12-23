import BarChart from '../components/BarChart.jsx'
import GroupProgress from '../components/GroupProgress.jsx'
import { dayNumber, fullDate, monthName } from '../services/dates.js'
import { CATEGORIES, PRIORITIES } from '../services/options.js'
import { countBy, productivity } from '../services/stats.js'

const percentText = (value) => (value === null ? 'No data' : `${value}%`)
const count = (value, word) => `${value} ${value === 1 ? word : `${word}s`}`

export default function AnalyticsPage({ tasks }) {
  const { perDay, streak, lastWeek, completionRate, onTimeRate } = productivity(tasks, 14)

  return (
    <>
      <dl className="figures">
        <div>
          <dt>Tasks completed</dt>
          <dd>{percentText(completionRate)}</dd>
        </div>
        <div>
          <dt>Finished on time</dt>
          <dd>{percentText(onTimeRate)}</dd>
        </div>
        <div>
          <dt>Finished in the last 7 days</dt>
          <dd>{count(lastWeek, 'task')}</dd>
        </div>
        <div>
          <dt>Days in a row with a finished task</dt>
          <dd>{count(streak, 'day')}</dd>
        </div>
      </dl>

      <section className="panel">
        <h2>Finished tasks per day</h2>
        <p className="page-note">
          {perDay.some((day) => day.value > 0) ? 'The last 14 days.' : 'Mark a task done to see your first bar here.'}
        </p>
        <BarChart
          label="Finished tasks per day in the last 14 days"
          items={perDay.map(({ date, value }, i) => ({
            // The month is written only on the first bar and when it changes.
            label: i === 0 || dayNumber(date) === 1 ? `${dayNumber(date)} ${monthName(date)}` : dayNumber(date),
            value,
            title: `${fullDate(date)}: ${count(value, 'task')} finished`,
          }))}
        />
      </section>

      <div className="two-columns">
        <section className="panel">
          <h2>By category</h2>
          <GroupProgress groups={countBy(tasks, 'category', CATEGORIES)} />
        </section>
        <section className="panel">
          <h2>By priority</h2>
          <GroupProgress groups={countBy(tasks, 'priority', [...PRIORITIES].reverse())} />
        </section>
      </div>
    </>
  )
}
