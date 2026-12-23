import { Router } from 'express'
import { getTasks, getTaskById, createTask, updateTask, deleteTask } from '../controllers/taskController.js'
import { allowRoles, requireLogin } from '../middleware/auth.js'
import { validateId, validateNewTask, validateTaskUpdate } from '../middleware/validateTask.js'

const router = Router()

// Reading the class tasks is open. Every change needs a login.
router.get('/', getTasks)
router.get('/:id', validateId, getTaskById)
router.post('/', requireLogin, allowRoles('teacher', 'admin'), validateNewTask, createTask)
router.put('/:id', requireLogin, validateId, validateTaskUpdate, updateTask) // students: own status only
router.delete('/:id', requireLogin, allowRoles('teacher', 'admin'), validateId, deleteTask)

export default router
