import { useCallback, useEffect, useState } from 'react'
import { Trash2, UserPlus } from 'lucide-react'
import AccountForm from '../components/AccountForm.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import LoadState from '../components/LoadState.jsx'
import * as api from '../services/taskService.js'

const groups = [
  { role: 'teacher', title: 'Teachers' },
  { role: 'student', title: 'Students' },
  { role: 'admin', title: 'Admin' },
]

// Only the admin sees this page. The API checks the role again.
export default function AccountsPage({ notify }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [adding, setAdding] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      setUsers(await api.getUsers())
    } catch (error) {
      setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function add(values) {
    const user = await api.createUser(values) // AccountForm shows the error if this throws
    setUsers((old) => [...old, user])
    setAdding(false)
    notify('success', 'Account added')
  }

  async function confirmDelete() {
    try {
      await api.deleteUser(userToDelete.id)
      setUsers((old) => old.filter((user) => user.id !== userToDelete.id))
      notify('success', 'Account deleted')
    } catch (error) {
      notify('error', error.message)
    } finally {
      setUserToDelete(null)
    }
  }

  if (loading || loadError) return <LoadState what="accounts" loading={loading} loadError={loadError} onRetry={load} />

  return (
    <>
      <div className="section-head">
        <p className="page-note">People log in with the email and password you give them.</p>
        <button className="button button-primary" onClick={() => setAdding(true)}>
          <UserPlus size={18} aria-hidden="true" />
          Add account
        </button>
      </div>
      {groups.map(({ role, title }) => {
        const members = users.filter((user) => user.role === role)
        return (
          <section className="panel" key={role}>
            <h2>{title} ({members.length})</h2>
            {members.length === 0 && <p className="page-note">No accounts yet.</p>}
            <ul className="accounts">
              {members.map((user) => (
                <li key={user.id}>
                  <span className="account-name">{user.name}</span>
                  <span className="account-email">{user.email}</span>
                  <span>{user.subject}</span>
                  {role !== 'admin' && (
                    <button
                      className="icon-button icon-danger"
                      onClick={() => setUserToDelete(user)}
                      aria-label={`Delete ${user.name}`}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {adding && <AccountForm onSave={add} onClose={() => setAdding(false)} />}
      {userToDelete && (
        <ConfirmDialog
          title="Delete this account?"
          text={
            userToDelete.role === 'student'
              ? `${userToDelete.name} can no longer log in, and their saved progress is removed.`
              : `${userToDelete.name} can no longer log in. The tasks they added stay.`
          }
          keepLabel="Keep account"
          deleteLabel="Delete account"
          onConfirm={confirmDelete}
          onCancel={() => setUserToDelete(null)}
        />
      )}
    </>
  )
}
