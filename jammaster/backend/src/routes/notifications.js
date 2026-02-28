import express from 'express';
import {
  getNotifications,
  markAsRead,
  respondToInvite,
  deleteNotification
} from '../controllers/notificationController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getNotifications);
router.patch('/:notificationId/read', authenticateToken, markAsRead);
router.post('/:notificationId/respond', authenticateToken, respondToInvite);
router.delete('/:notificationId', authenticateToken, deleteNotification);

export default router;
