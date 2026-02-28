import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { teamAPI, taskAPI } from '../services/api';
import { Plus, UserPlus, Clock, AlertCircle, CheckCircle2, Circle } from 'lucide-react';
import './TeamDetail.css';

const TeamDetail = () => {
  const { teamId } = useParams();
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [inviteUsername, setInviteUsername] = useState('');
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    deadline: '',
    assignedTo: '',
    category: 'general'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamData();
    const interval = setInterval(fetchTeamData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [teamId]);

  const fetchTeamData = async () => {
    try {
      const [teamResponse, tasksResponse] = await Promise.all([
        teamAPI.getTeamDetails(teamId),
        taskAPI.getTasks(teamId)
      ]);

      setTeam(teamResponse.data.team);
      setTasks(tasksResponse.data.tasks);
    } catch (error) {
      console.error('Failed to fetch team data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await teamAPI.inviteMember({ teamId, username: inviteUsername });
      alert('Convite enviado com sucesso!');
      setShowInviteModal(false);
      setInviteUsername('');
    } catch (error) {
      alert(error.response?.data?.error || 'Erro ao enviar convite');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.createTask({ teamId, ...taskForm });
      setShowTaskModal(false);
      setTaskForm({
        title: '',
        description: '',
        priority: 'medium',
        deadline: '',
        assignedTo: '',
        category: 'general'
      });
      fetchTeamData();
    } catch (error) {
      alert('Erro ao criar tarefa');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await taskAPI.updateTask(taskId, { status: newStatus });
      fetchTeamData();
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#ef4444',
      critical: '#dc2626'
    };
    return colors[priority] || colors.medium;
  };

  const getTimeRemaining = () => {
    if (!team?.jamEndDate) return null;
    const now = new Date();
    const end = new Date(team.jamEndDate);
    const diff = end - now;

    if (diff < 0) return 'Jam finalizada';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours < 24) {
      return `${hours}h ${minutes}m restantes`;
    }

    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h restantes`;
  };

  if (loading) {
    return <div className="loading">Carregando...</div>;
  }

  if (!team) {
    return <div className="error">Equipe não encontrada</div>;
  }

  const tasksByStatus = {
    todo: tasks.filter(t => t.status === 'todo'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    done: tasks.filter(t => t.status === 'done')
  };

  return (
    <div className="team-detail">
      <div className="team-header">
        <div>
          <h1>{team.name}</h1>
          <div className="team-meta">
            <span>{team.members.length} membros</span>
            <span>•</span>
            <span>{tasks.length} tarefas</span>
          </div>
        </div>

        <div className="team-actions">
          <button className="btn-secondary" onClick={() => setShowInviteModal(true)}>
            <UserPlus size={20} />
            Convidar
          </button>
          <button className="btn-primary" onClick={() => setShowTaskModal(true)}>
            <Plus size={20} />
            Nova Tarefa
          </button>
        </div>
      </div>

      {team.jamEndDate && (
        <div className="jam-timer-banner">
          <Clock size={24} />
          <div>
            <h3>Tempo Restante</h3>
            <p className="timer-display">{getTimeRemaining()}</p>
          </div>
        </div>
      )}

      <div className="team-members">
        <h2>Membros da Equipe</h2>
        <div className="members-list">
          {team.members.map(member => (
            <div key={member.userId} className="member-item">
              <div className="member-avatar">{member.username.charAt(0).toUpperCase()}</div>
              <div>
                <p className="member-name">{member.username}</p>
                <p className="member-role">{member.role === 'owner' ? 'Dono' : 'Membro'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="tasks-section">
        <h2>Tarefas (Priorizadas Automaticamente)</h2>

        <div className="kanban-board">
          <div className="kanban-column">
            <div className="column-header" style={{ borderColor: '#6b7280' }}>
              <Circle size={20} />
              <h3>A Fazer ({tasksByStatus.todo.length})</h3>
            </div>
            {tasksByStatus.todo.map(task => (
              <TaskCard
                key={task.taskId}
                task={task}
                members={team.members}
                onStatusChange={handleUpdateTaskStatus}
                getPriorityColor={getPriorityColor}
              />
            ))}
          </div>

          <div className="kanban-column">
            <div className="column-header" style={{ borderColor: '#f59e0b' }}>
              <AlertCircle size={20} />
              <h3>Em Progresso ({tasksByStatus.in_progress.length})</h3>
            </div>
            {tasksByStatus.in_progress.map(task => (
              <TaskCard
                key={task.taskId}
                task={task}
                members={team.members}
                onStatusChange={handleUpdateTaskStatus}
                getPriorityColor={getPriorityColor}
              />
            ))}
          </div>

          <div className="kanban-column">
            <div className="column-header" style={{ borderColor: '#10b981' }}>
              <CheckCircle2 size={20} />
              <h3>Concluído ({tasksByStatus.done.length})</h3>
            </div>
            {tasksByStatus.done.map(task => (
              <TaskCard
                key={task.taskId}
                task={task}
                members={team.members}
                onStatusChange={handleUpdateTaskStatus}
                getPriorityColor={getPriorityColor}
              />
            ))}
          </div>
        </div>
      </div>

      {showInviteModal && (
        <div className="modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Convidar Membro</h2>
            <form onSubmit={handleInvite}>
              <div className="form-group">
                <label>Nome de usuário</label>
                <input
                  type="text"
                  value={inviteUsername}
                  onChange={(e) => setInviteUsername(e.target.value)}
                  required
                  placeholder="nome_do_usuario"
                />
              </div>
              <div className="modal-buttons">
                <button type="button" className="btn-secondary" onClick={() => setShowInviteModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Enviar Convite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <h2>Nova Tarefa</h2>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>Título</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  required
                  placeholder="Nome da tarefa"
                />
              </div>

              <div className="form-group">
                <label>Descrição</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Detalhes da tarefa..."
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Prioridade</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  >
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                    <option value="critical">Crítica</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Categoria</label>
                  <select
                    value={taskForm.category}
                    onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                  >
                    <option value="general">Geral</option>
                    <option value="art">Arte</option>
                    <option value="programming">Programação</option>
                    <option value="audio">Áudio</option>
                    <option value="design">Design</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Prazo</label>
                  <input
                    type="datetime-local"
                    value={taskForm.deadline}
                    onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Atribuir a</label>
                  <select
                    value={taskForm.assignedTo}
                    onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  >
                    <option value="">Ninguém</option>
                    {team.members.map(member => (
                      <option key={member.userId} value={member.userId}>
                        {member.username}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-buttons">
                <button type="button" className="btn-secondary" onClick={() => setShowTaskModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Criar Tarefa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const TaskCard = ({ task, members, onStatusChange, getPriorityColor }) => {
  const assignedMember = members.find(m => m.userId === task.assignedTo);

  const getDeadlineStatus = () => {
    if (!task.deadline) return null;
    const now = new Date();
    const deadline = new Date(task.deadline);
    const hoursRemaining = (deadline - now) / (1000 * 60 * 60);

    if (hoursRemaining < 0) return { text: 'Atrasada', color: '#ef4444' };
    if (hoursRemaining < 6) return { text: `${Math.floor(hoursRemaining)}h restantes`, color: '#ef4444' };
    if (hoursRemaining < 24) return { text: `${Math.floor(hoursRemaining)}h restantes`, color: '#f59e0b' };
    return { text: `${Math.floor(hoursRemaining / 24)}d restantes`, color: '#10b981' };
  };

  const deadlineStatus = getDeadlineStatus();

  return (
    <div className="task-card">
      <div className="task-header">
        <div className="task-priority" style={{ backgroundColor: getPriorityColor(task.priority) }}>
          {task.priorityScore || 0}
        </div>
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.taskId, e.target.value)}
          className="task-status-select"
        >
          <option value="todo">A Fazer</option>
          <option value="in_progress">Em Progresso</option>
          <option value="done">Concluído</option>
        </select>
      </div>

      <h4>{task.title}</h4>
      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-meta">
        {task.category && (
          <span className="task-category">{task.category}</span>
        )}
        {deadlineStatus && (
          <span className="task-deadline" style={{ color: deadlineStatus.color }}>
            {deadlineStatus.text}
          </span>
        )}
      </div>

      {assignedMember && (
        <div className="task-assignee">
          <div className="member-avatar-small">
            {assignedMember.username.charAt(0).toUpperCase()}
          </div>
          <span>{assignedMember.username}</span>
        </div>
      )}
    </div>
  );
};

export default TeamDetail;
