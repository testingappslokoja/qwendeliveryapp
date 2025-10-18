import React, { useState, useEffect, createContext, useContext } from 'react';

// Push Notification Context
const PushNotificationContext = createContext();

// Push Notification Provider Component
const PushNotificationProvider = ({ children }) => {
  const [permission, setPermission] = useState('default'); // 'default', 'granted', 'denied'
  const [subscription, setSubscription] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState(null);

  // Check if service worker and push notifications are supported
  const isSupported = () => {
    return 'serviceWorker' in navigator && 'PushManager' in window;
  };

  // Request notification permission
  const requestPermission = async () => {
    if (!isSupported()) {
      setError('Push notifications are not supported in this browser');
      return 'unsupported';
    }

    try {
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult);

      if (permissionResult === 'granted') {
        // Subscribe to push notifications
        await subscribeToPush();
      }

      return permissionResult;
    } catch (err) {
      setError('Error requesting notification permission: ' + err.message);
      return 'error';
    }
  };

  // Subscribe to push notifications
  const subscribeToPush = async () => {
    try {
      // Register service worker
      const register = await navigator.serviceWorker.register('/sw.js');
      
      // Subscribe to push notifications
      const subscription = await register.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.REACT_APP_VAPID_PUBLIC_KEY)
      });

      setSubscription(subscription);

      // Send subscription to backend server
      await sendSubscriptionToBackend(subscription);

      return subscription;
    } catch (err) {
      setError('Error subscribing to push notifications: ' + err.message);
      throw err;
    }
  };

  // Send subscription to backend server
  const sendSubscriptionToBackend = async (subscription) => {
    try {
      const response = await fetch('/api/push-notifications/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subscription: subscription,
          userId: localStorage.getItem('userId') // Assuming user ID is stored in localStorage
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send subscription to backend');
      }
    } catch (err) {
      setError('Error sending subscription to backend: ' + err.message);
      throw err;
    }
  };

  // Unsubscribe from push notifications
  const unsubscribeFromPush = async () => {
    try {
      if (!subscription) return false;

      const result = await subscription.unsubscribe();
      setSubscription(null);

      // Remove subscription from backend server
      await removeSubscriptionFromBackend(subscription);

      return result;
    } catch (err) {
      setError('Error unsubscribing from push notifications: ' + err.message);
      throw err;
    }
  };

  // Remove subscription from backend server
  const removeSubscriptionFromBackend = async (subscription) => {
    try {
      const response = await fetch('/api/push-notifications/subscription', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          endpoint: subscription.endpoint
        })
      });

      if (!response.ok) {
        throw new Error('Failed to remove subscription from backend');
      }
    } catch (err) {
      setError('Error removing subscription from backend: ' + err.message);
      throw err;
    }
  };

  // Initialize push notifications
  useEffect(() => {
    if (!isSupported()) {
      setPermission('unsupported');
      return;
    }

    // Check current permission
    setPermission(Notification.permission);

    // Try to get existing subscription
    const getExistingSubscription = async () => {
      if (Notification.permission === 'granted') {
        const register = await navigator.serviceWorker.ready;
        const existingSubscription = await register.pushManager.getSubscription();
        
        if (existingSubscription) {
          setSubscription(existingSubscription);
        }
      }
    };

    getExistingSubscription();
  }, []);

  // Handle notification events
  useEffect(() => {
    if (!isSupported()) return;

    const handleNotification = (event) => {
      setNotifications(prev => [...prev, event.notification]);
    };

    navigator.serviceWorker.addEventListener('message', handleNotification);

    return () => {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.removeEventListener('message', handleNotification);
      }
    };
  }, []);

  const value = {
    permission,
    subscription,
    notifications,
    error,
    isSupported,
    requestPermission,
    subscribeToPush,
    unsubscribeFromPush
  };

  return (
    <PushNotificationContext.Provider value={value}>
      {children}
    </PushNotificationContext.Provider>
  );
};

// Helper function to convert base64 string to Uint8Array
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Hook to use push notifications
const usePushNotifications = () => {
  const context = useContext(PushNotificationContext);
  if (!context) {
    throw new Error('usePushNotifications must be used within a PushNotificationProvider');
  }
  return context;
};

// Notification Settings Component
const NotificationSettings = () => {
  const { permission, requestPermission, subscription, unsubscribeFromPush } = usePushNotifications();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    await requestPermission();
    setLoading(false);
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    await unsubscribeFromPush();
    setLoading(false);
  };

  return (
    <div className="notification-settings">
      <h3>Notification Settings</h3>
      
      <div className="permission-status">
        <p>Current Permission: <strong>{permission}</strong></p>
        
        {permission === 'default' && (
          <button onClick={handleSubscribe} disabled={loading}>
            {loading ? 'Requesting...' : 'Enable Push Notifications'}
          </button>
        )}
        
        {permission === 'granted' && subscription && (
          <button onClick={handleUnsubscribe} disabled={loading}>
            {loading ? 'Unsubscribing...' : 'Disable Push Notifications'}
          </button>
        )}
        
        {permission === 'denied' && (
          <p>Permission denied. Please enable notifications in your browser settings.</p>
        )}
        
        {permission === 'unsupported' && (
          <p>Push notifications are not supported in this browser.</p>
        )}
      </div>
      
      <div className="notification-preferences">
        <h4>Notification Preferences</h4>
        <div className="preference-group">
          <label>
            <input type="checkbox" defaultChecked /> Order updates
          </label>
          <label>
            <input type="checkbox" defaultChecked /> Delivery status
          </label>
          <label>
            <input type="checkbox" /> Promotional offers
          </label>
          <label>
            <input type="checkbox" defaultChecked /> Safety alerts
          </label>
        </div>
      </div>
    </div>
  );
};

export { PushNotificationProvider, usePushNotifications, NotificationSettings };