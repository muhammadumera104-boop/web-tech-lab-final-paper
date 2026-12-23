// Checks before a question is sent to Claude. Every question costs money, so there are limits.
const HOUR = 60 * 60 * 1000
const STUDENT_LIMIT = 10 // questions per hour for one student
const DAY_LIMIT = 100 // questions in 24 hours for all students together
let asked = [] // { studentId, time } of the last 24 hours

const isText = (value, max) => typeof value === 'string' && value.trim() !== '' && value.length <= max

export function validateQuestion(req, res, next) {
  const { question, earlier = [] } = req.body ?? {}
  if (!isText(question, 300)) {
    return res.status(400).json({ message: 'Write a question with 300 characters or less' })
  }
  // The earlier questions and answers of this talk, so "explain step 2" makes sense.
  const isTurn = (turn) => isText(turn?.question, 300) && isText(turn?.answer, 3000)
  if (!Array.isArray(earlier) || earlier.length > 3 || !earlier.every(isTurn)) {
    return res.status(400).json({ message: 'earlier can hold up to 3 questions with their answers' })
  }
  next()
}

export function limitQuestions(req, res, next) {
  const now = Date.now()
  asked = asked.filter(({ time }) => time > now - 24 * HOUR)
  const own = asked.filter(({ studentId, time }) => studentId === req.user.id && time > now - HOUR)
  if (own.length >= STUDENT_LIMIT) {
    return res.status(429).json({ message: `You can ask ${STUDENT_LIMIT} questions in one hour. Try again later.` })
  }
  if (asked.length >= DAY_LIMIT) {
    return res.status(429).json({ message: 'The AI guide has answered enough questions for today. Try again tomorrow.' })
  }
  asked.push({ studentId: req.user.id, time: now })
  next()
}
