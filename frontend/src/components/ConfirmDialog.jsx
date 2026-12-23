import { useState } from 'react'
import Modal from './Modal.jsx'

export default function ConfirmDialog({
  title, text, onConfirm, onCancel, keepLabel = 'Keep task', deleteLabel = 'Delete task',
}) {
  const [deleting, setDeleting] = useState(false)

  function handleDelete() {
    setDeleting(true)
    onConfirm()
  }

  return (
    <Modal labelledBy="confirm-title" onClose={onCancel} small>
      <h2 id="confirm-title">{title}</h2>
      <p className="confirm-text">{text}</p>
      <div className="form-actions">
        <button className="button button-plain" onClick={onCancel} disabled={deleting}>{keepLabel}</button>
        <button className="button button-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting...' : deleteLabel}
        </button>
      </div>
    </Modal>
  )
}
