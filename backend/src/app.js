import express from 'express'
import cors from 'cors'
import taskRoutes from './routes/taskRoutes.js'
import { requestLogger } from './middleware/requestLogger.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

const app = express()

// Only these websites may call the API from a browser.
// CLIENT_URL can hold more than one address, separated by commas.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))

app.use(cors({ origin: allowedOrigins }))
app.use(express.json()) // reads JSON request bodies into req.body
app.use(requestLogger)

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running' })
})

app.use('/api/items', taskRoutes)

// These two must stay last: they catch unknown routes and errors.
app.use(notFound)
app.use(errorHandler)

export default app
