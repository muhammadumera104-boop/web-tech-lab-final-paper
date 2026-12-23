// One row per category or priority: how many of its tasks are done.
export default function GroupProgress({ groups }) {
  return (
    <ul className="groups">
      {groups.map(({ name, total, done }) => (
        <li key={name}>
          <span className="group-name">{name}</span>
          <span className="group-count">{total ? `${done} of ${total} done` : 'No tasks'}</span>
          <progress value={done} max={total || 1} aria-label={`${name} tasks done`} />
        </li>
      ))}
    </ul>
  )
}
