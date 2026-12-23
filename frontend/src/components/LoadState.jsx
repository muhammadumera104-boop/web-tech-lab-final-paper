import { CloudOff } from 'lucide-react'

// Shown while data is loading, or when the server cannot be reached.
export default function LoadState({ what = 'tasks', loading, loadError, onRetry }) {
  if (loading) {
    return (
      <div className="state" role="status">
        <span className="spinner" aria-hidden="true" />
        <p className="state-title">Loading...</p>
        <p>Getting your {what} from the server.</p>
      </div>
    )
  }

  return (
    <div className="state state-error" role="alert">
      <CloudOff size={34} aria-hidden="true" />
      <p className="state-title">Your {what} could not be loaded</p>
      <p>{loadError}</p>
      <button className="button button-primary" onClick={onRetry}>Try again</button>
    </div>
  )
}
