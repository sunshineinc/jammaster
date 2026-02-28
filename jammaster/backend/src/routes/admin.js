import express from 'express';
import {
  getStats,
  getAllUsers,
  promoteUser,
  demoteUser,
  deleteUser,
  getAllTeams
} from '../controllers/adminController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', authenticateToken, getStats);
router.get('/users', authenticateToken, getAllUsers);
router.post('/users/:userId/promote', authenticateToken, promoteUser);
router.post('/users/:userId/demote', authenticateToken, demoteUser);
router.delete('/users/:userId', authenticateToken, deleteUser);
router.get('/teams', authenticateToken, getAllTeams);

export default router;
