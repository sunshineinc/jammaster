import { db } from '../config/firebase.js';

export const createTeam = async (req, res) => {
  try {
    const { name, jamId, jamEndDate } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Team name is required' });
    }

    const teamRef = db.collection('teams').doc();
    const teamId = teamRef.id;

    const teamData = {
      teamId,
      name,
      jamId: jamId || null,
      jamEndDate: jamEndDate || null,
      createdBy: req.userId,
      members: [{
        userId: req.userId,
        role: 'owner',
        joinedAt: new Date().toISOString()
      }],
      tasks: [],
      createdAt: new Date().toISOString()
    };

    await teamRef.set(teamData);

    // Add team to user's teams
    const userRef = db.collection('users').doc(req.userId);
    await userRef.update({
      teams: db.FieldValue.arrayUnion(teamId)
    });

    res.status(201).json({ message: 'Team created successfully', team: teamData });
  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({ error: 'Failed to create team' });
  }
};

export const inviteMember = async (req, res) => {
  try {
    const { teamId, username } = req.body;

    if (!teamId || !username) {
      return res.status(400).json({ error: 'Team ID and username are required' });
    }

    // Get team
    const teamDoc = await db.collection('teams').doc(teamId).get();
    if (!teamDoc.exists) {
      return res.status(404).json({ error: 'Team not found' });
    }

    const teamData = teamDoc.data();

    // Check if user is team member
    const isMember = teamData.members.some(m => m.userId === req.userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Only team members can invite' });
    }

    // Find user by username
    const usersSnapshot = await db.collection('users')
      .where('username', '==', username)
      .get();

    if (usersSnapshot.empty) {
      return res.status(404).json({ error: 'User not found' });
    }

    const invitedUserDoc = usersSnapshot.docs[0];
    const invitedUserId = invitedUserDoc.id;
    const invitedUserData = invitedUserDoc.data();

    // Check if already a member
    const alreadyMember = teamData.members.some(m => m.userId === invitedUserId);
    if (alreadyMember) {
      return res.status(400).json({ error: 'User is already a team member' });
    }

    // Create notification
    const notificationRef = db.collection('notifications').doc();
    const notificationData = {
      notificationId: notificationRef.id,
      userId: invitedUserId,
      type: 'team_invite',
      teamId,
      teamName: teamData.name,
      invitedBy: req.userId,
      invitedByUsername: (await db.collection('users').doc(req.userId).get()).data().username,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    await notificationRef.set(notificationData);

    // Add notification to user
    await db.collection('users').doc(invitedUserId).update({
      notifications: db.FieldValue.arrayUnion(notificationRef.id)
    });

    res.json({ message: 'Invitation sent successfully' });
  } catch (error) {
    console.error('Invite member error:', error);
    res.status(500).json({ error: 'Failed to send invitation' });
  }
};

export const respondToInvite = async (req, res) => {
  try {
    const { notificationId, accept } = req.body;

    if (!notificationId || accept === undefined) {
      return res.status(400).json({ error: 'Notification ID and accept status are required' });
    }

    const notificationDoc = await db.collection('notifications').doc(notificationId).get();
    if (!notificationDoc.exists) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    const notification = notificationDoc.data();

    if (notification.userId !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (notification.status !== 'pending') {
      return res.status(400).json({ error: 'Invitation already processed' });
    }

    if (accept) {
      // Add user to team
      const teamRef = db.collection('teams').doc(notification.teamId);
      await teamRef.update({
        members: db.FieldValue.arrayUnion({
          userId: req.userId,
          role: 'member',
          joinedAt: new Date().toISOString()
        })
      });

      // Add team to user's teams
      await db.collection('users').doc(req.userId).update({
        teams: db.FieldValue.arrayUnion(notification.teamId)
      });

      await notificationDoc.ref.update({ status: 'accepted' });
      res.json({ message: 'Invitation accepted' });
    } else {
      await notificationDoc.ref.update({ status: 'rejected' });
      res.json({ message: 'Invitation rejected' });
    }
  } catch (error) {
    console.error('Respond to invite error:', error);
    res.status(500).json({ error: 'Failed to process invitation' });
  }
};

export const getTeams = async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.userId).get();
    const userData = userDoc.data();

    if (!userData.teams || userData.teams.length === 0) {
      return res.json({ teams: [] });
    }

    const teamsPromises = userData.teams.map(teamId =>
      db.collection('teams').doc(teamId).get()
    );

    const teamsDocs = await Promise.all(teamsPromises);
    const teams = teamsDocs
      .filter(doc => doc.exists)
      .map(doc => doc.data());

    res.json({ teams });
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({ error: 'Failed to get teams' });
  }
};

export const getTeamDetails = async (req, res) => {
  try {
    const { teamId } = req.params;

    const teamDoc = await db.collection('teams').doc(teamId).get();
    if (!teamDoc.exists) {
      return res.status(404).json({ error: 'Team not found' });
    }

    const teamData = teamDoc.data();

    // Check if user is a member
    const isMember = teamData.members.some(m => m.userId === req.userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get member details
    const membersPromises = teamData.members.map(async (member) => {
      const userDoc = await db.collection('users').doc(member.userId).get();
      const userData = userDoc.data();
      return {
        ...member,
        username: userData.username,
        email: userData.email
      };
    });

    const membersWithDetails = await Promise.all(membersPromises);

    res.json({
      team: {
        ...teamData,
        members: membersWithDetails
      }
    });
  } catch (error) {
    console.error('Get team details error:', error);
    res.status(500).json({ error: 'Failed to get team details' });
  }
};
