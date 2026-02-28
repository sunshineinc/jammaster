import express from 'express';
import {
  createTeam,
  getMyTeams,
  getTeamById,
  inviteMember,
  updateTeam,
  deleteTeam
} from '../controllers/teamController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateToken, createTeam);
router.get('/my-teams', authenticateToken, getMyTeams);
router.get('/:teamId', authenticateToken, getTeamById);
router.post('/:teamId/invite', authenticateToken, inviteMember);
router.put('/:teamId', authenticateToken, updateTeam);
router.delete('/:teamId', authenticateToken, deleteTeam);

export default router;
