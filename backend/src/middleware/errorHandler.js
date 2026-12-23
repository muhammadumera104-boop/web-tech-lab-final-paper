// Runs when no route matched the address.
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

// Runs when a controller calls next(error).
export function errorHandler(error, req, res, next) {
  // express.json() marks a broken JSON body with status 400.
  if (error.status === 400) {
    return res.status(400).json({ message: 'The request body is not valid JSON' })
  }

  // Details go to the server log only, not to the user.
  console.error('Server error:', error.message)
  res.status(500).json({ message: 'Something went wrong on the server. Please try again.' })
}
