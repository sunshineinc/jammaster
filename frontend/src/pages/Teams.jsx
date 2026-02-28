import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../services/api';
import { Plus, Users } from 'lucide-react';

const Teams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [jamDuration, setJamDuration] = useState('48');
  const [customHours, setCustomHours] = useState('');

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

  const handleCreateTeam = async (e) => {
    e.preventDefault();

    const hours = jamDuration === 'custom' ? parseInt(customHours) : parseInt(jamDuration);
    const jamEndDate = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

    try {
      const response = await api.post('/teams', {
        name: teamName,
        jamEndDate
      });

      setShowModal(false);
      setTeamName('');
      setJamDuration('48');
      setCustomHours('');

      navigate(`/teams/${response.data.teamId}`);
    } catch (error) {
      console.error('Failed to create team:', error);
      alert('Failed to create team');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">My Teams</h1>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
          >
            <Plus size={18} />
            <span>Create Team</span>
          </button>
        </div>

        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : teams.length === 0 ? (
          <div className="text-center py-16 bg-gray-800 rounded-lg border border-gray-700">
            <Users size={64} className="mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400 mb-4">No teams yet</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
            >
              Create Your First Team
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => (
              <div
                key={team.teamId}
                onClick={() => navigate(`/teams/${team.teamId}`)}
                className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-purple-500 cursor-pointer transition"
              >
                <h3 className="text-xl font-bold mb-2">{team.name}</h3>
                <p className="text-gray-400 text-sm mb-4">
                  {team.members?.length || 0} members · {team.tasks?.length || 0} tasks
                </p>
                {team.jamEndDate && new Date(team.jamEndDate) > new Date() && (
                  <div className="bg-green-500/20 border border-green-500 rounded-md px-3 py-2 text-sm">
                    <p className="text-green-500 font-semibold">Jam Active</p>
                    <p className="text-gray-300">
                      Ends {new Date(team.jamEndDate).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Create New Team</h2>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Jam Duration
                </label>
                <select
                  value={jamDuration}
                  onChange={(e) => setJamDuration(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="24">24 hours</option>
                  <option value="48">48 hours</option>
                  <option value="72">72 hours</option>
                  <option value="168">1 week</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              {jamDuration === 'custom' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Custom Hours
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={customHours}
                    onChange={(e) => setCustomHours(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
                >
                  Create Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Teams;
