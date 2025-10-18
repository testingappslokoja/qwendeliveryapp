const express = require('express');
const { 
  getUserReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  toggleReminder
} = require('../controllers/reminderController');

const router = express.Router();

// GET /api/reminders/user/:userId - Get all reminders for a user
router.get('/user/:userId', getUserReminders);

// POST /api/reminders/user/:userId - Create a new reminder for a user
router.post('/user/:userId', createReminder);

// PUT /api/reminders/user/:userId/:reminderId - Update an existing reminder
router.put('/user/:userId/:reminderId', updateReminder);

// DELETE /api/reminders/user/:userId/:reminderId - Delete a reminder
router.delete('/user/:userId/:reminderId', deleteReminder);

// PUT /api/reminders/user/:userId/:reminderId/toggle - Toggle reminder status (enable/disable)
router.put('/user/:userId/:reminderId/toggle', toggleReminder);

module.exports = router;