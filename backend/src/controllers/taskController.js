import { db } from '../config/firebase.js';

// Task priority calculation based on deadline, importance, dependencies
const calculatePriority = (task, allTasks, jamEndDate) => {
  let score = 0;

  // Factor 1: Manual priority
  const priorityScores = { low: 1, medium: 3, high: 5, critical: 10 };
  score += priorityScores[task.priority] || 3;

  // Factor 2: Deadline proximity
  if (task.deadline) {
    const now = new Date();
    const deadline = new Date(task.deadline);
    const hoursUntilDeadline = (deadline - now) / (1000 * 60 * 60);

    if (hoursUntilDeadline < 0) {
      score += 15; // Overdue
    } else if (hoursUntilDeadline < 6) {
      score += 12; // Very urgent
    } else if (hoursUntilDeadline < 24) {
      score += 8; // Urgent
    } else if (hoursUntilDeadline < 48) {
      score += 4; // Soon
    }
  }

  // Factor 3: Jam end proximity
  if (jamEndDate) {
    const now = new Date();
    const jamEnd = new Date(jamEndDate);
    const hoursUntilJamEnd = (jamEnd - now) / (1000 * 60 * 60);

    if (hoursUntilJamEnd < 24) {
      score += 5;
    } else if (hoursUntilJamEnd < 48) {
      score += 2;
    }
  }

  // Factor 4: Dependencies (blocking other tasks)
  const blockingCount = allTasks.filter(t =>
    t.dependencies && t.dependencies.includes(task.taskId)
  ).length;
  score += blockingCount * 2;

  // Factor 5: Status
  if (task.status === 'in_progress') {
    score += 3;
  }

  return score;
};

export const createTask = async (req, res) => {
  try {
    const { teamId, title, description, priority, deadline, assignedTo, category } = req.body;

    if (!teamId || !title) {
      return res.status(400).json({ error: 'Team ID and title are required' });
    }

    const teamDoc = await db.collection('teams').doc(teamId).get();
    if (!teamDoc.exists) {
      return res.status(404).json({ error: 'Team not found' });
    }

    const teamData = teamDoc.data();
    const isMember = teamData.members.some(m => m.userId === req.userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const taskRef = db.collection('tasks').doc();
    const taskId = taskRef.id;

    const taskData = {
      taskId,
      teamId,
      title,
      description: description || '',
      priority: priority || 'medium',
      deadline: deadline || null,
      assignedTo: assignedTo || null,
      category: category || 'general',
      status: 'todo',
      createdBy: req.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
      dependencies: [],
      priorityScore: 0
    };

    await taskRef.set(taskData);

    // Add task to team
    await db.collection('teams').doc(teamId).update({
      tasks: db.FieldValue.arrayUnion(taskId)
    });

    // Recalculate priorities
    await recalculateTeamTaskPriorities(teamId);

    res.status(201).json({ message: 'Task created successfully', task: taskData });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

const recalculateTeamTaskPriorities = async (teamId) => {
  const teamDoc = await db.collection('teams').doc(teamId).get();
  const teamData = teamDoc.data();

  const tasksPromises = teamData.tasks.map(taskId =>
    db.collection('tasks').doc(taskId).get()
  );

  const tasksDocs = await Promise.all(tasksPromises);
  const tasks = tasksDocs.filter(doc => doc.exists).map(doc => doc.data());

  // Calculate priority for each task
  const updatePromises = tasks.map(task => {
    const priorityScore = calculatePriority(task, tasks, teamData.jamEndDate);
    return db.collection('tasks').doc(task.taskId).update({ priorityScore });
  });

  await Promise.all(updatePromises);
};

export const getTasks = async (req, res) => {
  try {
    const { teamId } = req.params;

    const teamDoc = await db.collection('teams').doc(teamId).get();
    if (!teamDoc.exists) {
      return res.status(404).json({ error: 'Team not found' });
    }

    const teamData = teamDoc.data();
    const isMember = teamData.members.some(m => m.userId === req.userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const tasksPromises = teamData.tasks.map(taskId =>
      db.collection('tasks').doc(taskId).get()
    );

    const tasksDocs = await Promise.all(tasksPromises);
    const tasks = tasksDocs
      .filter(doc => doc.exists)
      .map(doc => doc.data())
      .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));

    res.json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to get tasks' });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const updates = req.body;

    const taskDoc = await db.collection('tasks').doc(taskId).get();
    if (!taskDoc.exists) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const taskData = taskDoc.data();

    // Check if user is team member
    const teamDoc = await db.collection('teams').doc(taskData.teamId).get();
    const teamData = teamDoc.data();
    const isMember = teamData.members.some(m => m.userId === req.userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const allowedUpdates = ['title', 'description', 'priority', 'deadline', 'assignedTo', 'status', 'category'];
    const updateData = {};

    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    });

    if (updates.status === 'done' && taskData.status !== 'done') {
      updateData.completedAt = new Date().toISOString();
    }

    updateData.updatedAt = new Date().toISOString();

    await taskDoc.ref.update(updateData);

    // Recalculate priorities
    await recalculateTeamTaskPriorities(taskData.teamId);

    const updatedTask = { ...taskData, ...updateData };
    res.json({ message: 'Task updated successfully', task: updatedTask });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const taskDoc = await db.collection('tasks').doc(taskId).get();
    if (!taskDoc.exists) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const taskData = taskDoc.data();

    // Check if user is team member
    const teamDoc = await db.collection('teams').doc(taskData.teamId).get();
    const teamData = teamDoc.data();
    const isMember = teamData.members.some(m => m.userId === req.userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Remove from team
    await db.collection('teams').doc(taskData.teamId).update({
      tasks: db.FieldValue.arrayRemove(taskId)
    });

    await taskDoc.ref.delete();

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};
