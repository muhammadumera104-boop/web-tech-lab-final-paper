// Simple bar chart made with HTML. Each bar shows its number, so nothing depends on colour.
// items: [{ label: 'Mon', value: 3, title: 'Monday 21 December: 3 tasks' }]
export default function BarChart({ items, label }) {
  const highest = Math.max(1, ...items.map((item) => item.value))
  return (
    <ol className="bar-chart" aria-label={label}>
      {items.map((item) => (
        <li key={item.title} title={item.title} aria-label={item.title}>
          <span className="bar-value">{item.value || ''}</span>
          <span className="bar" style={{ height: `${(item.value / highest) * 100}px` }} />
          <span className="bar-label">{item.label}</span>
        </li>
      ))}
    </ol>
  )
}
