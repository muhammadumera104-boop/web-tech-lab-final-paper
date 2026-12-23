// Entry point: starts the API server.
import 'dotenv/config'
import app from './src/app.js'

const PORT = process.env.PORT || 5000

// 0.0.0.0 accepts connections from outside, which Railway needs.
app.listen(PORT, '0.0.0.0', () => {
  console.log(`API server is running on port ${PORT}`)
})
