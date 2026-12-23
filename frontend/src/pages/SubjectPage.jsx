import { useState } from 'react'
import Banner from '../components/Banner.jsx'
import TaskList from '../components/TaskList.jsx'
import { dueLabel } from '../services/dates.js'
import { subjectClass, subjectPhoto } from '../services/subjects.js'

const views = ['All', 'Pending', 'Done']

// The page of one subject: its photo, the progress and only its tasks.
export default function SubjectPage({ subject, tasks, onAdd, ...listProps }) {
  const [view, setView] = useState('All')
  const own = tasks.filter((task) => task.subject === subject)
  const done = own.filter((task) => task.status === 'Done').length
  const next = own.find((task) => task.status === 'Pending') // tasks arrive sorted by due date
  const shown = view === 'All' ? own : own.filter((task) => task.status === view)
  const ready = !listProps.loading && !listProps.loadError

  let title = 'Nothing to do here yet'
  let text = 'New tasks for this subject will appear on this page.'
  if (next) {
    title = `Next: ${next.title}`
    text = dueLabel(next.dueDate)
  } else if (own.length > 0) {
    title = 'All done'
    text = 'Every task of this subject is finished.'
  }

  return (
    <div className={subjectClass(subject)}>
      {ready && (
        <Banner photo={subjectPhoto(subject)} title={title} text={text}>
          {own.length > 0 && (
            <div className="banner-progress">
              <progress value={done} max={own.length} aria-label={`${subject} progress`} />
              <span>{done} of {own.length} done</span>
            </div>
          )}
        </Banner>
      )}
      {ready && own.length > 0 && (
        <div className="views" role="group" aria-label="Show">
          {views.map((name) => (
            <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>
              {name} ({name === 'All' ? own.length : own.filter((task) => task.status === name).length})
            </button>
          ))}
        </div>
      )}
      <TaskList
        {...listProps}
        tasks={shown}
        emptyTitle={own.length ? `No ${view.toLowerCase()} tasks` : `No ${subject} tasks yet`}
        emptyText={own.length ? 'Choose another view above.' : onAdd ? 'Add the first task of this subject.' : 'The teacher has not added any tasks.'}
        emptyAction="Add task"
        onEmptyAction={own.length === 0 && onAdd ? () => onAdd({ subject }) : undefined}
      />
    </div>
  )
}
