import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, pages, pageSize, onPage, onPageSize }) {
  return (
    <nav className="pagination" aria-label="Pages">
      <label>
        Tasks per page
        <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}>
          <option>5</option>
          <option>10</option>
          <option>20</option>
        </select>
      </label>
      <span aria-live="polite">Page {page} of {pages}</span>
      <div className="pagination-buttons">
        <button className="button button-plain" onClick={() => onPage(page - 1)} disabled={page === 1}>
          <ChevronLeft size={18} aria-hidden="true" />
          Previous
        </button>
        <button className="button button-plain" onClick={() => onPage(page + 1)} disabled={page === pages}>
          Next
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
