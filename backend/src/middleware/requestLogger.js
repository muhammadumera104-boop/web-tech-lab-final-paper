// Prints every request with its status code and time, for example:
// GET /api/items 200 85ms
export function requestLogger(req, res, next) {
  const start = Date.now()
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`)
  })
  next()
}
