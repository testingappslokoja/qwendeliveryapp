const express = require('express');
const { 
  sendNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllAsRead
} = require('../controllers/notificationsController');

const router = express.Router();

// POST /api/notifications - Send a new notification
router.post('/', sendNotification);

// GET /api/notifications/user/:userId - Get all notifications for a user
router.get('/user/:userId', getUserNotifications);

// PUT /api/notifications/:notificationId/read - Mark a specific notification as read
router.put('/:notificationId/read', markNotificationAsRead);

// PUT /api/notifications/user/:userId/read-all - Mark all notifications for a user as read
router.put('/user/:userId/read-all', markAllAsRead);

module.exports = router;