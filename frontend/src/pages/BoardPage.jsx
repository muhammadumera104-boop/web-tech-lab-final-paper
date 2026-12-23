import { useState } from 'react'
import BoardCard from '../components/BoardCard.jsx'

// "In progress" is a Pending task that was started, so the status stays Pending or Done.
const columns = [
  { name: 'To do', changes: { status: 'Pending', in_progress: false } },
  { name: 'In progress', changes: { status: 'Pending', in_progress: true } },
  { name: 'Done', changes: { status: 'Done' } },
]

function columnOf(task) {
  if (task.missed) return 'Missed'
  if (task.status === 'Done') return 'Done'
  return task.in_progress ? 'In progress' : 'To do'
}

export default function BoardPage({ tasks, busyId, onEdit, onChange }) {
  const [dragged, setDragged] = useState(null) // the task being dragged
  const [over, setOver] = useState('') // the column under the mouse

  // Students also get a Missed column. Nothing can be dropped there.
  const shown = tasks.some((task) => task.missed) ? [...columns, { name: 'Missed' }] : columns

  function move(task, name) {
    if (columnOf(task) === name) return
    const { changes } = columns.find((column) => column.name === name)
    onChange(task, changes, `Moved to ${name}`)
  }

  function handleDrop(event, name) {
    event.preventDefault()
    if (dragged) move(dragged, name)
    setDragged(null)
    setOver('')
  }

  return (
    <>
      <p className="page-note">Drag a task to another column, or choose the column on the task.</p>
      <div className="board">
        {shown.map(({ name, changes }) => {
          const group = tasks.filter((task) => columnOf(task) === name)
          return (
            <section
              key={name}
              className={over === name ? 'board-column board-column-over' : 'board-column'}
              aria-label={name}
              onDragOver={(event) => {
                if (!changes) return setOver('')
                event.preventDefault() // allows dropping here
                setOver(name)
              }}
              onDrop={(event) => handleDrop(event, name)}
            >
              <h2>
                {name} <span className="board-count">{group.length}</span>
              </h2>
              {group.length === 0 && <p className="board-empty">No tasks here</p>}
              <ul>
                {group.map((task) => (
                  <BoardCard
                    key={task.id}
                    task={task}
                    column={name}
                    columns={columns}
                    busy={busyId === task.id}
                    onEdit={onEdit}
                    onMove={move}
                    onDragStart={setDragged}
                    onDragEnd={() => {
                      setDragged(null)
                      setOver('')
                    }}
                  />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}
