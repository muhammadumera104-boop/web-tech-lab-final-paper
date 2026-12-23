export default function TagList({ tags }) {
  if (tags.length === 0) return null
  return (
    <span className="tags">
      {tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
    </span>
  )
}
