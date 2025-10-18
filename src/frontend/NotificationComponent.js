import React, { useState, useEffect } from 'react';
import NotificationService from './NotificationService';

// Notification Context to manage notifications globally
const NotificationContext = React.createContext();

// Notification Provider Component
const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  // Initialize notification service
  useEffect(() => {
    const notificationService = new NotificationService();
  }, []);

  const addNotification = (notification) => {
    const newNotification = {
      ...notification,
      id: Date.now(), // Simple ID generation
      timestamp: new Date().toISOString(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev]); // New notifications appear first

    // Auto-remove notification after a period if needed
    if (notification.autoDismiss !== false) {
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, notification.duration || 5000);
    }
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const markAsRead = (id) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const value = {
    notifications,
    addNotification,
    removeNotification,
    markAsRead,
    markAllAsRead
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationContainer />
    </NotificationContext.Provider>
  );
};

// Notification Container Component (shows all active notifications)
const NotificationContainer = () => {
  const { notifications, removeNotification, markAsRead } = React.useContext(NotificationContext);

  return (
    <div className="notification-container">
      {notifications.map(notification => (
        <div 
          key={notification.id} 
          className={`notification notification-${notification.type || 'info'} ${notification.read ? 'read' : 'unread'}`}
          onClick={() => {
            markAsRead(notification.id);
            if (notification.onClick) {
              notification.onClick();
            }
          }}
        >
          <div className="notification-header">
            <span className="notification-title">{notification.title}</span>
            <button 
              className="notification-close" 
              onClick={(e) => {
                e.stopPropagation();
                removeNotification(notification.id);
              }}
            >
              ×
            </button>
          </div>
          <div className="notification-body">
            {notification.message}
          </div>
          <div className="notification-time">
            {new Date(notification.timestamp).toLocaleTimeString()}
          </div>
        </div>
      ))}
    </div>
  );
};

// Hook to use notifications
const useNotifications = () => {
  const context = React.useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Notification Trigger Component (for testing purposes)
const NotificationTrigger = () => {
  const { addNotification } = useNotifications();

  const showSampleNotification = () => {
    addNotification({
      title: "Order Update",
      message: "Your gas cylinder order is on the way!",
      type: "info",
      duration: 5000,
      onClick: () => console.log('Notification clicked')
    });
  };

  return (
    <button onClick={showSampleNotification}>
      Show Sample Notification
    </button>
  );
};

export { NotificationProvider, useNotifications, NotificationTrigger };

// Default export of a simple notification component
const Notification = ({ notification }) => {
  return (
    <div className={`notification notification-${notification.type}`}>
      <h4>{notification.title}</h4>
      <p>{notification.message}</p>
    </div>
  );
};

export default Notification;