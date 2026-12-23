import { TASK_SUBJECTS } from '../services/options.js'
import { countBy } from '../services/stats.js'
import { subjectClass, subjectPage, subjectPhoto } from '../services/subjects.js'

// One photo card for each subject. A click opens the page of that subject.
export default function SubjectCards({ tasks }) {
  return (
    <ul className="subject-cards">
      {TASK_SUBJECTS.map((subject) => {
        const own = tasks.filter((task) => task.subject === subject)
        const done = own.filter((task) => task.status === 'Done').length
        return (
          <li key={subject} className={subjectClass(subject)}>
            <a href={`#${subjectPage(subject)}`}>
              <img src={subjectPhoto(subject)} alt="" loading="lazy" width="1200" height="640" />
              <span className="subject-card-name">{subject}</span>
              <span className="subject-card-count">
                {own.length === 0 ? 'No tasks yet' : `${done} of ${own.length} done`}
              </span>
              <progress value={done} max={own.length || 1} aria-label={`${subject} progress`} />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
