// In-memory storage for notifications (in a real app, use a database)
let notifications = [];
let notificationIdCounter = 1;

// Mock WebSocket server implementation (in a real app, use Socket.IO or similar)
// For this example, we'll simulate the WebSocket functionality

const sendNotification = async (req, res) => {
  try {
    const { userId, type, title, message, data } = req.body;

    // Validate required fields
    if (!userId || !type || !title || !message) {
      return res.status(400).json({ 
        message: 'Missing required fields: userId, type, title, message' 
      });
    }

    // Create notification object
    const newNotification = {
      id: `notif-${++notificationIdCounter}`,
      userId,
      type,
      title,
      message,
      data: data || {},
      timestamp: new Date().toISOString(),
      read: false
    };

    // Store notification (in a real app, save to database)
    notifications.push(newNotification);

    // In a real app, we would send this notification via WebSocket to the user
    // For this example, we'll just return the notification
    res.status(201).json({ 
      message: 'Notification sent successfully',
      notification: newNotification
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ 
      message: 'An error occurred while sending the notification' 
    });
  }
};

const getUserNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Filter notifications for this user
    const userNotifications = notifications
      .filter(notification => notification.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)); // Sort by newest first

    res.status(200).json({ notifications: userNotifications });
  } catch (error) {
    console.error('Get user notifications error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving notifications' 
    });
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    
    // Find the notification
    const notificationIndex = notifications.findIndex(n => n.id === notificationId);
    if (notificationIndex === -1) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check if the notification belongs to the user making the request
    // In a real app, you would get the user ID from the JWT token
    // const requestingUserId = req.user.id; // Extracted from JWT
    // if (notifications[notificationIndex].userId !== requestingUserId) {
    //   return res.status(403).json({ message: 'Not authorized to update this notification' });
    // }

    // Mark as read
    notifications[notificationIndex].read = true;

    res.status(200).json({ 
      message: 'Notification marked as read',
      notification: { ...notifications[notificationIndex] }
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating notification status' 
    });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Mark all notifications for this user as read
    let updatedCount = 0;
    notifications.forEach(notification => {
      if (notification.userId === userId && !notification.read) {
        notification.read = true;
        updatedCount++;
      }
    });

    res.status(200).json({ 
      message: `${updatedCount} notifications marked as read` 
    });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating notifications' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const notificationsController = {
  sendNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllAsRead
};

module.exports = notificationsController;