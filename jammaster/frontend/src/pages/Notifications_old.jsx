import React, { useState, useEffect } from 'react';
import { notificationAPI, teamAPI } from '../services/api';
import { Bell, Check, X, Clock, UserPlus, AlertCircle } from 'lucide-react';
import './Notifications.css';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationAPI.getNotifications();
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespondInvite = async (notificationId, accept) => {
    try {
      await teamAPI.respondToInvite({ notificationId, accept });
      fetchNotifications();
    } catch (error) {
      alert('Erro ao responder convite');
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationAPI.markAsRead(notificationId);
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'team_invite':
        return <UserPlus size={24} />;
      case 'task_reminder':
        return <Clock size={24} />;
      case 'jam_ending':
        return <AlertCircle size={24} />;
      default:
        return <Bell size={24} />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'team_invite':
        return '#8b5cf6';
      case 'task_reminder':
        return '#f59e0b';
      case 'jam_ending':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  if (loading) {
    return <div className="loading">Carregando...</div>;
  }

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <h1>Notificações</h1>
        <p>Fique por dentro de tudo que acontece</p>
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell size={64} color="var(--text-dim)" />
          <h2>Nenhuma notificação</h2>
          <p>Você está em dia com tudo!</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(notification => (
            <NotificationItem
              key={notification.notificationId}
              notification={notification}
              onRespondInvite={handleRespondInvite}
              onMarkAsRead={handleMarkAsRead}
              getIcon={getNotificationIcon}
              getColor={getNotificationColor}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const NotificationItem = ({ notification, onRespondInvite, onMarkAsRead, getIcon, getColor }) => {
  const renderContent = () => {
    switch (notification.type) {
      case 'team_invite':
        return (
          <>
            <p>
              <strong>{notification.invitedByUsername}</strong> convidou você para participar da equipe{' '}
              <strong>{notification.teamName}</strong>
            </p>
            {notification.status === 'pending' && (
              <div className="notification-actions">
                <button
                  className="btn-accept"
                  onClick={() => onRespondInvite(notification.notificationId, true)}
                >
                  <Check size={18} />
                  Aceitar
                </button>
                <button
                  className="btn-reject"
                  onClick={() => onRespondInvite(notification.notificationId, false)}
                >
                  <X size={18} />
                  Recusar
                </button>
              </div>
            )}
            {notification.status === 'accepted' && (
              <p className="status-text accepted">Convite aceito</p>
            )}
            {notification.status === 'rejected' && (
              <p className="status-text rejected">Convite recusado</p>
            )}
          </>
        );

      case 'task_reminder':
        return (
          <p>
            Lembrete: A tarefa <strong>{notification.taskTitle}</strong> da equipe{' '}
            <strong>{notification.teamName}</strong> tem prazo em {notification.hoursRemaining}h
          </p>
        );

      case 'jam_ending':
        return (
          <p>
            A jam da equipe <strong>{notification.teamName}</strong> termina em{' '}
            {notification.hoursRemaining}h!
          </p>
        );

      default:
        return <p>Notificação</p>;
    }
  };

  return (
    <div className={`notification-item ${!notification.read && notification.status !== 'pending' ? 'unread' : ''}`}>
      <div className="notification-icon" style={{ backgroundColor: getColor(notification.type) }}>
        {getIcon(notification.type)}
      </div>

      <div className="notification-content">
        {renderContent()}
        <span className="notification-time">
          {new Date(notification.createdAt).toLocaleString('pt-BR')}
        </span>
      </div>

      {!notification.read && notification.status !== 'pending' && (
        <button
          className="mark-read-btn"
          onClick={() => onMarkAsRead(notification.notificationId)}
          title="Marcar como lida"
        >
          <Check size={18} />
        </button>
      )}
    </div>
  );
};

export default Notifications;
