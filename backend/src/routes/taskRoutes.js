import { Router } from 'express'
import { askGuide } from '../controllers/guideController.js'
import { getTasks, getTaskById, createTask, updateTask, deleteTask } from '../controllers/taskController.js'
import { allowRoles, requireLogin } from '../middleware/auth.js'
import { limitQuestions, validateQuestion } from '../middleware/guideCheck.js'
import { validateId, validateNewTask, validateTaskUpdate } from '../middleware/validateTask.js'

const router = Router()

// Reading the class tasks is open. Every change needs a login.
router.get('/', getTasks)
router.get('/:id', validateId, getTaskById)
router.post('/', requireLogin, allowRoles('teacher', 'admin'), validateNewTask, createTask)
router.put('/:id', requireLogin, validateId, validateTaskUpdate, updateTask) // students: own status only
router.delete('/:id', requireLogin, allowRoles('teacher', 'admin'), validateId, deleteTask)
// AI guide: hints for students, answered by Claude.
router.post('/:id/guide', requireLogin, allowRoles('student'), validateId, validateQuestion, limitQuestions, askGuide)

export default router
