import { useEffect, useState } from 'react'
import LoadState from './components/LoadState.jsx'
import Tracker from './components/Tracker.jsx'
import LoginPage from './pages/LoginPage.jsx'
import { clearToken, getToken, saveToken } from './services/session.js'
import * as api from './services/taskService.js'

// Decides what to show: the login page, or the tracker for the person who logged in.
export default function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(Boolean(getToken()))
  const [checkError, setCheckError] = useState('')
  const [message, setMessage] = useState('')

  function logout(text = '') {
    clearToken()
    setMessage(text)
    setUser(null)
  }

  // After a refresh the token is still there: ask the API whose it is.
  async function checkLogin() {
    setChecking(true)
    setCheckError('')
    try {
      setUser(await api.getMe())
    } catch (error) {
      if (error.status !== 401) setCheckError(error.message)
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => {
    api.onLoginEnded(logout) // any request that gets a 401 leads back to the login page
    if (getToken()) checkLogin()
  }, [])

  function handleLogin({ token, user: account }) {
    saveToken(token)
    window.location.hash = 'dashboard'
    setUser(account)
  }

  if (checking || checkError) {
    return (
      <div className="login-check">
        <LoadState what="account" loading={checking} loadError={checkError} onRetry={checkLogin} />
      </div>
    )
  }
  if (!user) return <LoginPage message={message} onLogin={handleLogin} />
  // key: a different person starts with an empty tracker
  return <Tracker key={user.id} user={user} onLogout={() => logout()} />
}
