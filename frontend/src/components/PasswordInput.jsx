import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// A password box with a button that shows what was typed.
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="password">
      <input {...props} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className="icon-button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  )
}
