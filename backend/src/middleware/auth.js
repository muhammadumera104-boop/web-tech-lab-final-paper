import jwt from 'jsonwebtoken'
import supabase from '../config/supabase.js'

// Reads "Authorization: Bearer <token>" and puts the account in req.user.
// The account is read from the database each time, so a deleted user loses access at once.
async function findUser(req) {
  const [type, token] = (req.headers.authorization || '').split(' ')
  if (type !== 'Bearer' || !token) return null

  let userId
  try {
    userId = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).id
  } catch {
    return null // wrong or expired token
  }
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, role, subject')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

// For addresses that work with and without login.
export async function readUser(req, res, next) {
  try {
    req.user = await findUser(req)
    // A token was sent but is no longer good: say so, instead of treating them as a visitor.
    if (!req.user && req.headers.authorization) {
      return res.status(401).json({ message: 'Your login has ended. Please log in again.' })
    }
    next()
  } catch (error) {
    next(error)
  }
}

// 401: we do not know who you are.
export function requireLogin(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Please log in first' })
  next()
}

// 403: we know who you are, but your role may not do this.
export const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Your account is not allowed to do this' })
  }
  next()
}
