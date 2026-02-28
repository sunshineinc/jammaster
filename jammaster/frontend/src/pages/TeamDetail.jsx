import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../services/api';
import { Plus, UserPlus } from 'lucide-react';

const TeamDetail = () => {
  const { teamId } = useParams();
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamData();
  }, [teamId]);

  const fetchTeamData = async () => {
    try {
      const [teamRes, tasksRes] = await Promise.all([
        api.get(`/teams/${teamId}`),
        api.get(`/tasks/team/${teamId}`)
      ]);
      setTeam(teamRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Layout><p>Loading...</p></Layout>;
  if (!team) return <Layout><p>Team not found</p></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h1 className="text-3xl font-bold">{team.name}</h1>
          <p className="text-gray-400 mt-2">Members: {team.members?.length || 0}</p>
          <p className="text-gray-400">Tasks: {tasks.length}</p>
        </div>
      </div>
    </Layout>
  );
};

export default TeamDetail;
