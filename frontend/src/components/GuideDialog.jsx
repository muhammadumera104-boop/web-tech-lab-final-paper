import { useEffect, useRef, useState } from 'react'
import { askGuide } from '../services/taskService.js'
import Modal from './Modal.jsx'

const examples = ['How do I start?', 'Explain the topic in simple words', 'What should I check at the end?']

// A short talk with Claude about one task. It gives hints, not the finished work.
export default function GuideDialog({ task, onClose }) {
  const [talk, setTalk] = useState([]) // [{ question, answer }]
  const [question, setQuestion] = useState('')
  const [waiting, setWaiting] = useState('') // the question that has no answer yet
  const [error, setError] = useState('')
  const end = useRef(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [talk, waiting])

  async function ask(text) {
    setWaiting(text)
    setError('')
    try {
      const { answer } = await askGuide(task.id, text, talk.slice(-3))
      setTalk((old) => [...old, { question: text, answer }])
      setQuestion('')
    } catch (problem) {
      setError(problem.message)
    } finally {
      setWaiting('')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (question.trim() && !waiting) ask(question.trim())
  }

  return (
    <Modal labelledBy="guide-title" onClose={onClose}>
      <h2 id="guide-title">AI guide</h2>
      <p className="guide-task">{task.title}</p>
      <p className="page-note">Ask for a hint or the next step. The guide does not do the work for you.</p>

      <div className="guide-talk" aria-live="polite">
        {talk.map((turn, i) => (
          <div key={i}>
            <p className="guide-question">{turn.question}</p>
            <p className="guide-answer">{turn.answer}</p>
          </div>
        ))}
        {waiting && (
          <div>
            <p className="guide-question">{waiting}</p>
            <p className="guide-answer guide-waiting">Thinking...</p>
          </div>
        )}
        <span ref={end} />
      </div>

      {talk.length === 0 && !waiting && (
        <div className="views">
          {examples.map((text) => <button key={text} type="button" onClick={() => ask(text)}>{text}</button>)}
        </div>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="guide-question">Your question</label>
          <input
            type="text"
            id="guide-question"
            autoFocus
            maxLength="300"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            aria-describedby="guide-note"
          />
          <p id="guide-note" className="guide-note">
            Questions are answered by Claude, an AI from Anthropic. It can make mistakes. Do not write private details.
          </p>
        </div>
        <div className="form-actions">
          <button type="button" className="button button-plain" onClick={onClose}>Close</button>
          <button type="submit" className="button button-primary" disabled={!question.trim() || Boolean(waiting)}>Ask</button>
        </div>
      </form>
    </Modal>
  )
}
