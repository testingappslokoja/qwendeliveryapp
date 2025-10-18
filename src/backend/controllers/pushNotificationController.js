// In-memory storage for push notification subscriptions (in a real app, use a database)
let pushSubscriptions = [];

// Validate subscription data
const validateSubscription = (subscription) => {
  const errors = [];
  
  if (!subscription.endpoint) {
    errors.push('Subscription endpoint is required');
  }
  
  if (!subscription.keys || !subscription.keys.auth || !subscription.keys.p256dh) {
    errors.push('Subscription keys (auth and p256dh) are required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Save a new push subscription
const saveSubscription = async (req, res) => {
  try {
    const { subscription, userId } = req.body;

    // Validate the subscription data
    const validation = validateSubscription(subscription);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid subscription data',
        errors: validation.errors
      });
    }

    // Check if subscription already exists
    const existingIndex = pushSubscriptions.findIndex(
      sub => sub.endpoint === subscription.endpoint
    );
    
    if (existingIndex !== -1) {
      // Update existing subscription
      pushSubscriptions[existingIndex] = {
        ...pushSubscriptions[existingIndex],
        subscription,
        userId,
        updatedAt: new Date().toISOString()
      };
    } else {
      // Create new subscription
      const newSubscription = {
        id: `sub-${Date.now()}`,
        subscription,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      pushSubscriptions.push(newSubscription);
    }

    res.status(201).json({ 
      message: 'Subscription saved successfully',
      subscription: newSubscription || pushSubscriptions[existingIndex]
    });
  } catch (error) {
    console.error('Save subscription error:', error);
    res.status(500).json({ 
      message: 'An error occurred while saving the subscription' 
    });
  }
};

// Remove a push subscription
const removeSubscription = async (req, res) => {
  try {
    const { endpoint } = req.body;

    if (!endpoint) {
      return res.status(400).json({ 
        message: 'Endpoint is required' 
      });
    }

    const initialLength = pushSubscriptions.length;
    pushSubscriptions = pushSubscriptions.filter(
      sub => sub.subscription.endpoint !== endpoint
    );
    
    if (pushSubscriptions.length === initialLength) {
      return res.status(404).json({ 
        message: 'Subscription not found' 
      });
    }

    res.status(200).json({ 
      message: 'Subscription removed successfully'
    });
  } catch (error) {
    console.error('Remove subscription error:', error);
    res.status(500).json({ 
      message: 'An error occurred while removing the subscription' 
    });
  }
};

// Send a push notification to a specific user
const sendPushNotification = async (req, res) => {
  try {
    const { userId, title, body, data, icon, badge, tag } = req.body;

    // Find all subscriptions for the user
    const userSubscriptions = pushSubscriptions.filter(
      sub => sub.userId === userId
    );

    if (userSubscriptions.length === 0) {
      return res.status(404).json({ 
        message: 'No subscriptions found for this user' 
      });
    }

    // In a real app, you would use a library like web-push to send the actual notifications
    // For this example, we'll just log what would be sent
    
    // Example using web-push (would need to be installed: npm install web-push)
    /*
    const webpush = require('web-push');
    
    // Set VAPID details (your application server's public and private keys)
    webpush.setVapidDetails(
      'mailto:your-email@example.com',
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    
    const payload = JSON.stringify({
      title,
      body,
      data,
      icon: icon || '/qwendelivery-icon.png',
      badge: badge || '/qwendelivery-badge.png',
      tag: tag || 'default'
    });
    
    const promises = userSubscriptions.map(sub => {
      return webpush.sendNotification(
        sub.subscription,
        payload
      ).catch(err => {
        console.error('Error sending notification:', err);
        // Remove invalid subscriptions
        if (err.statusCode === 410) { // Gone
          pushSubscriptions = pushSubscriptions.filter(s => s.id !== sub.id);
        }
      });
    });
    
    await Promise.all(promises);
    */

    // For this demo, we'll just log the notification
    userSubscriptions.forEach(sub => {
      console.log(`Sending notification to ${sub.userId}:`, {
        endpoint: sub.subscription.endpoint,
        title,
        body,
        data
      });
    });

    res.status(200).json({ 
      message: `${userSubscriptions.length} notification(s) sent successfully`,
      count: userSubscriptions.length
    });
  } catch (error) {
    console.error('Send push notification error:', error);
    res.status(500).json({ 
      message: 'An error occurred while sending the notification' 
    });
  }
};

// Send a push notification to all users (for announcements)
const sendBroadcastNotification = async (req, res) => {
  try {
    const { title, body, data, icon, badge, tag } = req.body;

    if (pushSubscriptions.length === 0) {
      return res.status(404).json({ 
        message: 'No subscriptions found' 
      });
    }

    // In a real app, you would use a library like web-push to send the actual notifications
    // For this example, we'll just log what would be sent
    
    console.log(`Sending broadcast notification:`, {
      title,
      body,
      data,
      icon,
      badge,
      tag
    });

    pushSubscriptions.forEach(sub => {
      console.log(`Sending to ${sub.userId}:`, {
        endpoint: sub.subscription.endpoint,
        title,
        body,
        data
      });
    });

    res.status(200).json({ 
      message: `${pushSubscriptions.length} broadcast notification(s) sent successfully`,
      count: pushSubscriptions.length
    });
  } catch (error) {
    console.error('Send broadcast notification error:', error);
    res.status(500).json({ 
      message: 'An error occurred while sending the broadcast notification' 
    });
  }
};

// Get user's notification preferences
const getUserNotificationPreferences = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // In a real app, this would fetch from a database
    // For this example, we'll return default preferences
    
    const defaultPreferences = {
      userId,
      orderUpdates: true,
      deliveryStatus: true,
      promotionalOffers: false,
      safetyAlerts: true,
      updatedAt: new Date().toISOString()
    };

    res.status(200).json({ preferences: defaultPreferences });
  } catch (error) {
    console.error('Get user notification preferences error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving notification preferences' 
    });
  }
};

// Update user's notification preferences
const updateUserNotificationPreferences = async (req, res) => {
  try {
    const { userId } = req.params;
    const preferences = req.body;
    
    // In a real app, this would save to a database
    // For this example, we'll just return the preferences
    
    const updatedPreferences = {
      userId,
      orderUpdates: preferences.orderUpdates !== undefined ? preferences.orderUpdates : true,
      deliveryStatus: preferences.deliveryStatus !== undefined ? preferences.deliveryStatus : true,
      promotionalOffers: preferences.promotionalOffers !== undefined ? preferences.promotionalOffers : false,
      safetyAlerts: preferences.safetyAlerts !== undefined ? preferences.safetyAlerts : true,
      updatedAt: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Notification preferences updated successfully',
      preferences: updatedPreferences
    });
  } catch (error) {
    console.error('Update user notification preferences error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating notification preferences' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const pushNotificationController = {
  saveSubscription,
  removeSubscription,
  sendPushNotification,
  sendBroadcastNotification,
  getUserNotificationPreferences,
  updateUserNotificationPreferences
};

module.exports = pushNotificationController;