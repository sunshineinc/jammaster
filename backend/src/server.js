import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';

import authRoutes from './routes/auth.js';
import teamRoutes from './routes/teams.js';
import taskRoutes from './routes/tasks.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';

import { db } from './config/firebase.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'JamMaster API is running' });
});

// Reminder system - check every hour
cron.schedule('0 * * * *', async () => {
  try {
    console.log('Running reminder check...');

    const now = new Date();
    const tasksSnapshot = await db.collection('tasks')
      .where('status', '!=', 'done')
      .get();

    for (const taskDoc of tasksSnapshot.docs) {
      const task = taskDoc.data();

      if (task.deadline) {
        const deadline = new Date(task.deadline);
        const hoursUntilDeadline = (deadline - now) / (1000 * 60 * 60);

        // Send reminder 24h, 6h, and 1h before deadline
        if (
          (hoursUntilDeadline > 23 && hoursUntilDeadline <= 24) ||
          (hoursUntilDeadline > 5 && hoursUntilDeadline <= 6) ||
          (hoursUntilDeadline > 0 && hoursUntilDeadline <= 1)
        ) {
          // Get team members
          const teamDoc = await db.collection('teams').doc(task.teamId).get();
          const teamData = teamDoc.data();

          // Create reminder notifications
          for (const member of teamData.members) {
            const notificationRef = db.collection('notifications').doc();
            await notificationRef.set({
              notificationId: notificationRef.id,
              userId: member.userId,
              type: 'task_reminder',
              taskId: task.taskId,
              taskTitle: task.title,
              teamId: task.teamId,
              teamName: teamData.name,
              deadline: task.deadline,
              hoursRemaining: Math.floor(hoursUntilDeadline),
              status: 'unread',
              createdAt: new Date().toISOString()
            });

            await db.collection('users').doc(member.userId).update({
              notifications: db.FieldValue.arrayUnion(notificationRef.id)
            });
          }
        }
      }
    }

    console.log('Reminder check completed');
  } catch (error) {
    console.error('Reminder check error:', error);
  }
});

// Jam timer check - every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  try {
    const now = new Date();
    const teamsSnapshot = await db.collection('teams')
      .where('jamEndDate', '!=', null)
      .get();

    for (const teamDoc of teamsSnapshot.docs) {
      const team = teamDoc.data();
      const jamEnd = new Date(team.jamEndDate);
      const hoursUntilEnd = (jamEnd - now) / (1000 * 60 * 60);

      // Notify 24h, 12h, 6h, 3h, 1h before jam ends
      if (
        (hoursUntilEnd > 23 && hoursUntilEnd <= 24) ||
        (hoursUntilEnd > 11 && hoursUntilEnd <= 12) ||
        (hoursUntilEnd > 5 && hoursUntilEnd <= 6) ||
        (hoursUntilEnd > 2 && hoursUntilEnd <= 3) ||
        (hoursUntilEnd > 0 && hoursUntilEnd <= 1)
      ) {
        for (const member of team.members) {
          const notificationRef = db.collection('notifications').doc();
          await notificationRef.set({
            notificationId: notificationRef.id,
            userId: member.userId,
            type: 'jam_ending',
            teamId: team.teamId,
            teamName: team.name,
            jamEndDate: team.jamEndDate,
            hoursRemaining: Math.floor(hoursUntilEnd),
            status: 'unread',
            createdAt: new Date().toISOString()
          });

          await db.collection('users').doc(member.userId).update({
            notifications: db.FieldValue.arrayUnion(notificationRef.id)
          });
        }
      }
    }
  } catch (error) {
    console.error('Jam timer check error:', error);
  }
});

app.listen(PORT, () => {
  console.log(`JamMaster server running on port ${PORT}`);
});

export default app;
