import { db } from '../config/firebase.js';
import admin from 'firebase-admin';

export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;

    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();

    const notificationIds = userData.notifications || [];

    if (notificationIds.length === 0) {
      return res.json([]);
    }

    // Fetch all notifications
    const notifications = [];
    for (const notifId of notificationIds) {
      const notifDoc = await db.collection('notifications').doc(notifId).get();
      if (notifDoc.exists) {
        notifications.push(notifDoc.data());
      }
    }

    // Sort by createdAt descending
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    await db.collection('notifications').doc(notificationId).update({
      status: 'read'
    });

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

export const respondToInvite = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const { accept } = req.body;
    const userId = req.user.userId;

    const notifDoc = await db.collection('notifications').doc(notificationId).get();
    if (!notifDoc.exists) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    const notification = notifDoc.data();

    if (notification.type !== 'team_invite') {
      return res.status(400).json({ error: 'Not a team invite notification' });
    }

    if (accept) {
      // Add user to team
      const teamRef = db.collection('teams').doc(notification.teamId);
      const teamDoc = await teamRef.get();
      const teamData = teamDoc.data();

      const newMember = {
        userId: userId,
        username: req.user.username,
        joinedAt: new Date().toISOString()
      };

      await teamRef.update({
        members: admin.firestore.FieldValue.arrayUnion(newMember)
      });

      // Add team to user
      await db.collection('users').doc(userId).update({
        teams: admin.firestore.FieldValue.arrayUnion(notification.teamId)
      });

      // Update notification
      await db.collection('notifications').doc(notificationId).update({
        status: 'accepted',
        respondedAt: new Date().toISOString()
      });

      res.json({ message: 'Invite accepted', teamId: notification.teamId });
    } else {
      // Decline invite
      await db.collection('notifications').doc(notificationId).update({
        status: 'declined',
        respondedAt: new Date().toISOString()
      });

      res.json({ message: 'Invite declined' });
    }
  } catch (error) {
    console.error('Respond to invite error:', error);
    res.status(500).json({ error: 'Failed to respond to invite' });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.userId;

    // Remove from user's notification list
    await db.collection('users').doc(userId).update({
      notifications: admin.firestore.FieldValue.arrayRemove(notificationId)
    });

    // Delete notification document
    await db.collection('notifications').doc(notificationId).delete();

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
};
