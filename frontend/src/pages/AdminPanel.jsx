import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import { Users, Layers, CheckSquare, Shield, Trash2 } from 'lucide-react';

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, teamsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/teams')
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
      setTeams(teamsRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePromote = async (userId) => {
    try {
      await api.post(`/admin/users/${userId}/promote`);
      fetchData();
    } catch (error) {
      console.error('Failed to promote user:', error);
    }
  };

  const handleDemote = async (userId) => {
    try {
      await api.post(`/admin/users/${userId}/demote`);
      fetchData();
    } catch (error) {
      console.error('Failed to demote user:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      await api.delete(`/admin/users/${userId}`);
      fetchData();
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  if (loading) {
    return (
      <Layout>
        <p className="text-gray-400">Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Admin Panel</h1>

        <div className="flex space-x-2 border-b border-gray-700">
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-2 ${activeTab === 'stats' ? 'border-b-2 border-purple-500 text-purple-500' : 'text-gray-400'}`}
          >
            Statistics
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 ${activeTab === 'users' ? 'border-b-2 border-purple-500 text-purple-500' : 'text-gray-400'}`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab('teams')}
            className={`px-4 py-2 ${activeTab === 'teams' ? 'border-b-2 border-purple-500 text-purple-500' : 'text-gray-400'}`}
          >
            Teams
          </button>
        </div>

        {activeTab === 'stats' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Users</p>
                    <p className="text-3xl font-bold text-purple-500">{stats.totalUsers}</p>
                  </div>
                  <Users size={32} className="text-purple-500" />
                </div>
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Teams</p>
                    <p className="text-3xl font-bold text-amber-500">{stats.totalTeams}</p>
                  </div>
                  <Layers size={32} className="text-amber-500" />
                </div>
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Tasks</p>
                    <p className="text-3xl font-bold text-green-500">{stats.totalTasks}</p>
                  </div>
                  <CheckSquare size={32} className="text-green-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-lg font-bold mb-4">Tasks by Status</h3>
                <div className="space-y-2">
                  {Object.entries(stats.tasksByStatus).map(([status, count]) => (
                    <div key={status} className="flex justify-between">
                      <span className="text-gray-400 capitalize">{status.replace('_', ' ')}</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-lg font-bold mb-4">Tasks by Category</h3>
                <div className="space-y-2">
                  {Object.entries(stats.tasksByCategory).map(([category, count]) => (
                    <div key={category} className="flex justify-between">
                      <span className="text-gray-400 capitalize">{category}</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-gray-800 rounded-lg border border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-700">
                  <tr>
                    <th className="text-left p-4">Username</th>
                    <th className="text-left p-4">Email</th>
                    <th className="text-left p-4">Teams</th>
                    <th className="text-left p-4">Admin</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.userId} className="border-b border-gray-700">
                      <td className="p-4">{user.username}</td>
                      <td className="p-4 text-gray-400">{user.email}</td>
                      <td className="p-4">{user.teams?.length || 0}</td>
                      <td className="p-4">
                        {user.isAdmin ? (
                          <Shield size={16} className="text-purple-500" />
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex space-x-2">
                          {user.isAdmin ? (
                            <button
                              onClick={() => handleDemote(user.userId)}
                              className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded"
                            >
                              Demote
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePromote(user.userId)}
                              className="px-3 py-1 text-sm bg-purple-600 hover:bg-purple-700 rounded"
                            >
                              Promote
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteUser(user.userId)}
                            className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 rounded"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'teams' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => (
              <div key={team.teamId} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-xl font-bold mb-2">{team.name}</h3>
                <p className="text-gray-400 text-sm mb-4">
                  {team.members?.length || 0} members · {team.tasks?.length || 0} tasks
                </p>
                {team.jamEndDate && new Date(team.jamEndDate) > new Date() && (
                  <div className="bg-green-500/20 border border-green-500 rounded-md px-3 py-2 text-sm">
                    <p className="text-green-500 font-semibold">Jam Active</p>
                    <p className="text-gray-300 text-xs">
                      Ends {new Date(team.jamEndDate).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminPanel;
