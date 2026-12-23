import { useEffect } from 'react'
import { CircleAlert, CircleCheck, X } from 'lucide-react'

export default function Notification({ type, text, onClose }) {
  // Closes by itself after 4 seconds.
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [onClose])

  const Icon = type === 'error' ? CircleAlert : CircleCheck
  return (
    <div className={`notification notification-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={20} aria-hidden="true" />
      <span>{text}</span>
      <button className="icon-button" onClick={onClose} aria-label="Close message">
        <X size={16} />
      </button>
    </div>
  )
}
