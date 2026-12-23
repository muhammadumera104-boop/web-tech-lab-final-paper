import { useState } from 'react'
import Modal from './Modal.jsx'

export default function ConfirmDialog({ title, text, onConfirm, onCancel }) {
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
        <button className="button button-plain" onClick={onCancel} disabled={deleting}>Keep task</button>
        <button className="button button-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete task'}
        </button>
      </div>
    </Modal>
  )
}
