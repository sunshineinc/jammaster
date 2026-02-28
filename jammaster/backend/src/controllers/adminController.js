import { db } from '../config/firebase.js';

export const getStats = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const usersSnapshot = await db.collection('users').get();
    const teamsSnapshot = await db.collection('teams').get();
    const tasksSnapshot = await db.collection('tasks').get();

    const stats = {
      totalUsers: usersSnapshot.size,
      totalTeams: teamsSnapshot.size,
      totalTasks: tasksSnapshot.size,
      tasksByStatus: {
        todo: 0,
        in_progress: 0,
        done: 0
      },
      tasksByCategory: {
        art: 0,
        programming: 0,
        audio: 0,
        design: 0,
        general: 0
      }
    };

    tasksSnapshot.forEach(doc => {
      const task = doc.data();
      stats.tasksByStatus[task.status] = (stats.tasksByStatus[task.status] || 0) + 1;
      stats.tasksByCategory[task.category] = (stats.tasksByCategory[task.category] || 0) + 1;
    });

    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => {
      const user = doc.data();
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
};

export const promoteUser = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { userId } = req.params;

    await db.collection('users').doc(userId).update({
      isAdmin: true
    });

    res.json({ message: 'User promoted to admin' });
  } catch (error) {
    console.error('Promote user error:', error);
    res.status(500).json({ error: 'Failed to promote user' });
  }
};

export const demoteUser = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { userId } = req.params;

    if (userId === req.user.userId) {
      return res.status(400).json({ error: 'Cannot demote yourself' });
    }

    await db.collection('users').doc(userId).update({
      isAdmin: false
    });

    res.json({ message: 'User demoted from admin' });
  } catch (error) {
    console.error('Demote user error:', error);
    res.status(500).json({ error: 'Failed to demote user' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { userId } = req.params;

    if (userId === req.user.userId) {
      return res.status(400).json({ error: 'Cannot delete yourself' });
    }

    await db.collection('users').doc(userId).delete();

    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

export const getAllTeams = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const teamsSnapshot = await db.collection('teams').get();
    const teams = teamsSnapshot.docs.map(doc => doc.data());

    res.json(teams);
  } catch (error) {
    console.error('Get all teams error:', error);
    res.status(500).json({ error: 'Failed to get teams' });
  }
};
