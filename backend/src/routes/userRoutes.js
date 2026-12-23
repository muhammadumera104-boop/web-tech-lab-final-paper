import { Router } from 'express'
import { createUser, deleteUser, getUsers } from '../controllers/userController.js'
import { allowRoles, requireLogin } from '../middleware/auth.js'
import { validateId } from '../middleware/validateTask.js'

const router = Router()

router.use(requireLogin, allowRoles('admin')) // every address below is for the admin only
router.get('/', getUsers)
router.post('/', createUser)
router.delete('/:id', validateId, deleteUser)

export default router
