import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import supabase from '../config/supabase.js'
import { guideIsOn } from './guideController.js'
import { clearWrongLogins, countWrongLogin } from '../middleware/loginLimit.js'

// Compared when the email is unknown, so both cases take the same time.
const EMPTY_HASH = bcrypt.hashSync('no such account', 10)

// ai_guide tells the website whether to show the AI guide buttons.
const forWebsite = (user) => ({ ...user, ai_guide: user.role === 'student' && guideIsOn() })

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { email, password, role } = req.body ?? {}
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Enter your email and password' })
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, role, subject, password_hash')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle()
    if (error) throw error

    const correct = await bcrypt.compare(password, user?.password_hash ?? EMPTY_HASH)
    if (!user || !correct) {
      countWrongLogin(req)
      return res.status(401).json({ message: 'The email or password is wrong' })
    }
    // The login page sends the chosen tab. Each role must use its own login.
    if (role !== undefined && role !== user.role) {
      return res.status(403).json({ message: `This is a ${user.role} account. Use the ${user.role} login.` })
    }

    clearWrongLogins(req)
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' })
    const { password_hash, ...safeUser } = user // the hash never leaves the server
    res.status(200).json({ token, user: forWebsite(safeUser) })
  } catch (error) {
    next(error)
  }
}

// GET /api/auth/me
export function me(req, res) {
  res.status(200).json(forWebsite(req.user))
}
