import bcrypt from 'bcryptjs'
import { SUBJECTS } from '../config/roles.js'
import supabase from '../config/supabase.js'

const SAFE_COLUMNS = 'id, name, email, role, subject, created_at' // never password_hash

// GET /api/users
export async function getUsers(req, res, next) {
  try {
    const { data, error } = await supabase.from('users').select(SAFE_COLUMNS).order('id')
    if (error) throw error
    res.status(200).json(data)
  } catch (error) {
    next(error)
  }
}

// POST /api/users: the admin adds a teacher or a student.
export async function createUser(req, res, next) {
  try {
    const { name, email, password, role, subject } = req.body ?? {}
    const errors = {}
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 60) {
      errors.name = 'Enter a name of up to 60 characters'
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a correct email'
    }
    // bcrypt reads only the first 72 bytes of a password.
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
      errors.password = 'Use 8 to 72 characters'
    }
    if (!['teacher', 'student'].includes(role)) errors.role = 'Role must be teacher or student'
    if (role === 'teacher' && !SUBJECTS.includes(subject)) errors.subject = 'Choose a subject'
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please correct the account details', errors })
    }

    const { data, error } = await supabase
      .from('users')
      .insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        subject: role === 'teacher' ? subject : null,
        password_hash: await bcrypt.hash(password, 10),
      })
      .select(SAFE_COLUMNS)
      .single()
    if (error?.code === '23505') { // unique rule of the email column
      const message = 'This email already has an account'
      return res.status(409).json({ message, errors: { email: message } })
    }
    if (error) throw error
    res.status(201).json(data)
  } catch (error) {
    next(error)
  }
}

// DELETE /api/users/:id: admin accounts cannot be deleted here.
export async function deleteUser(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('users')
      .delete()
      .eq('id', req.params.id)
      .neq('role', 'admin')
      .select(SAFE_COLUMNS)
      .maybeSingle()
    if (error) throw error
    if (!data) return res.status(404).json({ message: 'Teacher or student not found' })
    res.status(200).json({ message: 'Account deleted', user: data })
  } catch (error) {
    next(error)
  }
}
