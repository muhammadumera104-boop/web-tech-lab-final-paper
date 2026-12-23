// Stops password guessing: 10 wrong logins for one email from one address, then wait 15 minutes.
const LIMIT = 10
const WAIT = 15 * 60 * 1000
const wrongLogins = new Map() // key -> { count, until }

// Railway writes the visitor's address in X-Real-IP. Without a proxy, req.ip is the address.
const addressOf = (req) => req.headers['x-real-ip'] ?? req.ip
const keyOf = (req) => `${addressOf(req)} ${String(req.body?.email ?? '').trim().toLowerCase()}`

export function loginLimit(req, res, next) {
  const entry = wrongLogins.get(keyOf(req))
  if (entry && entry.until > Date.now() && entry.count >= LIMIT) {
    return res.status(429).json({ message: 'Too many wrong logins. Try again in 15 minutes.' })
  }
  next()
}

export function countWrongLogin(req) {
  const now = Date.now()
  for (const [key, entry] of wrongLogins) if (entry.until <= now) wrongLogins.delete(key)
  const entry = wrongLogins.get(keyOf(req)) ?? { count: 0, until: now + WAIT }
  entry.count += 1
  wrongLogins.set(keyOf(req), entry)
}

export const clearWrongLogins = (req) => wrongLogins.delete(keyOf(req))
