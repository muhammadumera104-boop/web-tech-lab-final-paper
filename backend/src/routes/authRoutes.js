import { Router } from 'express'
import { login, me } from '../controllers/authController.js'
import { requireLogin } from '../middleware/auth.js'
import { loginLimit } from '../middleware/loginLimit.js'

const router = Router()

router.post('/login', loginLimit, login)
router.get('/me', requireLogin, me)

export default router
