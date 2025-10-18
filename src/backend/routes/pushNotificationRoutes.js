const express = require('express');
const { 
  saveSubscription,
  removeSubscription,
  sendPushNotification,
  sendBroadcastNotification,
  getUserNotificationPreferences,
  updateUserNotificationPreferences
} = require('../controllers/pushNotificationController');

const router = express.Router();

// POST /api/push-notifications/subscription - Save a push notification subscription
router.post('/subscription', saveSubscription);

// DELETE /api/push-notifications/subscription - Remove a push notification subscription
router.delete('/subscription', removeSubscription);

// POST /api/push-notifications/send - Send a push notification to a specific user
router.post('/send', sendPushNotification);

// POST /api/push-notifications/broadcast - Send a push notification to all users
router.post('/broadcast', sendBroadcastNotification);

// GET /api/push-notifications/users/:userId/preferences - Get notification preferences for a user
router.get('/users/:userId/preferences', getUserNotificationPreferences);

// PUT /api/push-notifications/users/:userId/preferences - Update notification preferences for a user
router.put('/users/:userId/preferences', updateUserNotificationPreferences);

module.exports = router;