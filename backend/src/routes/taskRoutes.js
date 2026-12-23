import { Router } from 'express'
import { getTasks, getTaskById, createTask, updateTask, deleteTask } from '../controllers/taskController.js'
import { validateId, validateNewTask, validateTaskUpdate } from '../middleware/validateTask.js'

const router = Router()

router.get('/', getTasks)
router.get('/:id', validateId, getTaskById)
router.post('/', validateNewTask, createTask)
router.put('/:id', validateId, validateTaskUpdate, updateTask)
router.delete('/:id', validateId, deleteTask)

export default router
