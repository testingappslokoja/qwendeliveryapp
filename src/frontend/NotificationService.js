// Notification Service
class NotificationService {
  constructor() {
    this.supported = this.checkNotificationSupport();
    this.requestPermission();
  }

  // Check if browser notifications are supported
  checkNotificationSupport() {
    return 'Notification' in window;
  }

  // Request notification permissions
  async requestPermission() {
    if (!this.supported) {
      console.log('Browser notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  // Show a notification
  showNotification(title, options = {}) {
    if (!this.supported) {
      console.log('Browser notifications not supported');
      // As a fallback, we could show an in-app notification
      this.showInAppNotification(title, options);
      return;
    }

    if (Notification.permission === 'granted') {
      return new Notification(title, options);
    } else {
      // Show in-app notification as fallback
      this.showInAppNotification(title, options);
    }
  }

  // Show an in-app notification (for when browser notifications aren't available)
  showInAppNotification(title, options = {}) {
    // Create a DOM element to display the notification
    // This would typically be handled by your UI framework
    const notificationElement = document.createElement('div');
    notificationElement.className = 'in-app-notification';
    notificationElement.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #333;
      color: white;
      padding: 15px;
      border-radius: 5px;
      z-index: 10000;
      min-width: 300px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    `;
    
    notificationElement.innerHTML = `
      <div><strong>${title}</strong></div>
      <div>${options.body || ''}</div>
    `;
    
    document.body.appendChild(notificationElement);
    
    // Remove the notification after 5 seconds
    setTimeout(() => {
      if (notificationElement.parentNode) {
        notificationElement.parentNode.removeChild(notificationElement);
      }
    }, 5000);
    
    return notificationElement;
  }

  // Create notification payload for WebSocket or API
  createNotificationPayload(userId, type, title, message, data = {}) {
    return {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      type,
      title,
      message,
      data,
      timestamp: new Date().toISOString(),
      read: false
    };
  }
}

export default NotificationService;