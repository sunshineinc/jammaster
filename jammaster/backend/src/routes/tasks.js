import express from 'express';
import {
  createTask,
  getTeamTasks,
  updateTask,
  deleteTask
} from '../controllers/taskController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateToken, createTask);
router.get('/team/:teamId', authenticateToken, getTeamTasks);
router.put('/:taskId', authenticateToken, updateTask);
router.delete('/:taskId', authenticateToken, deleteTask);

export default router;
