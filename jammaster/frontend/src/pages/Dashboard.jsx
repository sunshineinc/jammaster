import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import api from '../services/api';
import { Users, CheckSquare, Clock, Plus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams/my-teams');
      setTeams(response.data);
    } catch (error) {
      console.error('Failed to fetch teams:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <button
            onClick={() => navigate('/teams')}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
          >
            <Plus size={18} />
            <span>New Team</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">My Teams</p>
                <p className="text-3xl font-bold text-purple-500">{teams.length}</p>
              </div>
              <Users size={32} className="text-purple-500" />
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Active Tasks</p>
                <p className="text-3xl font-bold text-amber-500">
                  {teams.reduce((sum, team) => sum + (team.tasks?.filter(t => t.status !== 'done').length || 0), 0)}
                </p>
              </div>
              <CheckSquare size={32} className="text-amber-500" />
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Ongoing Jams</p>
                <p className="text-3xl font-bold text-green-500">
                  {teams.filter(t => t.jamEndDate && new Date(t.jamEndDate) > new Date()).length}
                </p>
              </div>
              <Clock size={32} className="text-green-500" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-xl font-bold mb-4">Recent Teams</h2>

          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : teams.length === 0 ? (
            <div className="text-center py-8">
              <Users size={48} className="mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400 mb-4">No teams yet</p>
              <button
                onClick={() => navigate('/teams')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
              >
                Create Your First Team
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {teams.slice(0, 5).map((team) => (
                <div
                  key={team.teamId}
                  onClick={() => navigate(`/teams/${team.teamId}`)}
                  className="flex items-center justify-between p-4 bg-gray-700 rounded-md hover:bg-gray-600 cursor-pointer"
                >
                  <div>
                    <h3 className="font-semibold">{team.name}</h3>
                    <p className="text-sm text-gray-400">
                      {team.members?.length || 0} members · {team.tasks?.length || 0} tasks
                    </p>
                  </div>
                  {team.jamEndDate && new Date(team.jamEndDate) > new Date() && (
                    <div className="text-right">
                      <p className="text-sm text-green-500">Jam Active</p>
                      <p className="text-xs text-gray-400">
                        Ends {new Date(team.jamEndDate).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
