// Creates the login accounts. Run once with: npm run seed
// The admin email and all passwords come from .env, so they are never in the code.
// Running it again sets the same accounts and passwords and does not make copies.
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { SUBJECTS } from '../src/config/roles.js'
import supabase from '../src/config/supabase.js'

const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_USER_PASSWORD } = process.env
if (!SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD || !SEED_USER_PASSWORD) {
  console.error('Fill in SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD in .env first.')
  process.exit(1)
}

const accounts = [
  { name: 'Admin', email: SEED_ADMIN_EMAIL.toLowerCase(), role: 'admin', subject: null, password: SEED_ADMIN_PASSWORD },
  ...SUBJECTS.map((subject) => ({
    name: `${subject} teacher`,
    email: `${subject.toLowerCase()}@gmail.com`,
    role: 'teacher',
    subject,
    password: SEED_USER_PASSWORD,
  })),
  ...Array.from({ length: 10 }, (_, i) => ({
    name: `Student ${i + 1}`,
    email: `student${i + 1}@gmail.com`,
    role: 'student',
    subject: null,
    password: SEED_USER_PASSWORD,
  })),
]

const rows = await Promise.all(
  accounts.map(async ({ password, ...account }) => ({ ...account, password_hash: await bcrypt.hash(password, 10) })),
)
const { data, error } = await supabase.from('users').upsert(rows, { onConflict: 'email' }).select('email, role')
if (error) {
  console.error('The accounts could not be saved:', error.message)
  process.exit(1)
}
console.log(`${data.length} accounts are ready`)
