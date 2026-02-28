import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Layout from '../components/Layout';
import { Bell, Check, X, Clock, UserPlus, AlertCircle } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespondInvite = async (notificationId, accept) => {
    try {
      await api.post(`/notifications/${notificationId}/respond`, { accept });
      fetchNotifications();
    } catch (error) {
      alert('Failed to respond to invite');
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);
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

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-gray-400">Stay updated on everything</p>
        </div>

        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 bg-gray-800 rounded-lg border border-gray-700">
            <Bell size={64} className="mx-auto text-gray-600 mb-4" />
            <h2 className="text-xl font-bold mb-2">No notifications</h2>
            <p className="text-gray-400">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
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
    </Layout>
  );
};

const NotificationItem = ({ notification, onRespondInvite, onMarkAsRead, getIcon, getColor }) => {
  const renderContent = () => {
    switch (notification.type) {
      case 'team_invite':
        return (
          <>
            <p>
              <strong>{notification.invitedByUsername}</strong> invited you to join team{' '}
              <strong>{notification.teamName}</strong>
            </p>
            {notification.status === 'unread' && (
              <div className="flex space-x-2 mt-2">
                <button
                  className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm"
                  onClick={() => onRespondInvite(notification.notificationId, true)}
                >
                  <Check size={16} />
                  <span>Accept</span>
                </button>
                <button
                  className="flex items-center space-x-1 px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
                  onClick={() => onRespondInvite(notification.notificationId, false)}
                >
                  <X size={16} />
                  <span>Decline</span>
                </button>
              </div>
            )}
            {notification.status === 'accepted' && (
              <p className="text-green-500 text-sm mt-1">Invite accepted</p>
            )}
            {notification.status === 'declined' && (
              <p className="text-red-500 text-sm mt-1">Invite declined</p>
            )}
          </>
        );

      case 'task_reminder':
        return (
          <p>
            Reminder: Task <strong>{notification.taskTitle}</strong> from team{' '}
            <strong>{notification.teamName}</strong> is due in {notification.hoursRemaining}h
          </p>
        );

      case 'jam_ending':
        return (
          <p>
            The jam for team <strong>{notification.teamName}</strong> ends in{' '}
            {notification.hoursRemaining}h!
          </p>
        );

      default:
        return <p>Notification</p>;
    }
  };

  return (
    <div className={`flex items-start space-x-4 p-4 rounded-lg border ${notification.status === 'unread' ? 'bg-gray-800 border-purple-500' : 'bg-gray-800/50 border-gray-700'}`}>
      <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: getColor(notification.type) + '40', color: getColor(notification.type) }}>
        {getIcon(notification.type)}
      </div>

      <div className="flex-1">
        {renderContent()}
        <p className="text-xs text-gray-500 mt-1">
          {new Date(notification.createdAt).toLocaleString()}
        </p>
      </div>

      {notification.status === 'unread' && notification.type !== 'team_invite' && (
        <button
          className="flex-shrink-0 p-2 hover:bg-gray-700 rounded"
          onClick={() => onMarkAsRead(notification.notificationId)}
          title="Mark as read"
        >
          <Check size={18} />
        </button>
      )}
    </div>
  );
};

export default Notifications;
