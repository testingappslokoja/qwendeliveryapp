// In-memory storage for reminders (in a real app, use a database)
let reminders = [];
let reminderIdCounter = 1;

// Calculate next reminder date based on frequency
const calculateNextReminderDate = (lastRefillDate, frequency) => {
  const date = new Date(lastRefillDate);
  
  switch (frequency) {
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'bi-weekly':
      date.setDate(date.getDate() + 14);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
    default:
      date.setMonth(date.getMonth() + 1);
  }
  
  return date.toISOString();
};

// Validate reminder data
const validateReminder = (reminderData) => {
  const errors = [];
  
  if (!reminderData.cylinderSize || reminderData.cylinderSize <= 0) {
    errors.push('Cylinder size is required');
  }
  
  if (!['weekly', 'bi-weekly', 'monthly'].includes(reminderData.frequency)) {
    errors.push('Invalid frequency. Must be weekly, bi-weekly, or monthly');
  }
  
  if (!reminderData.lastRefillDate) {
    errors.push('Last refill date is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Get all reminders for a user
const getUserReminders = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Filter reminders for this user
    const userReminders = reminders
      .filter(reminder => reminder.userId === userId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)); // Sort by creation date

    res.status(200).json({ reminders: userReminders });
  } catch (error) {
    console.error('Get user reminders error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving reminders' 
    });
  }
};

// Create a new reminder
const createReminder = async (req, res) => {
  try {
    const { userId } = req.params;
    const reminderData = req.body;

    // Validate the reminder data
    const validation = validateReminder(reminderData);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid reminder data',
        errors: validation.errors
      });
    }

    // Calculate next reminder date
    const nextReminderDate = calculateNextReminderDate(
      reminderData.lastRefillDate, 
      reminderData.frequency
    );

    // Create new reminder
    const newReminder = {
      id: `reminder-${++reminderIdCounter}`,
      userId,
      ...reminderData,
      nextReminderDate: nextReminderDate,
      enabled: reminderData.enabled !== false, // Default to true if not specified
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Add to the list
    reminders.push(newReminder);

    res.status(201).json({ 
      message: 'Reminder created successfully',
      reminder: newReminder
    });
  } catch (error) {
    console.error('Create reminder error:', error);
    res.status(500).json({ 
      message: 'An error occurred while creating the reminder' 
    });
  }
};

// Update an existing reminder
const updateReminder = async (req, res) => {
  try {
    const { userId, reminderId } = req.params;
    const reminderData = req.body;

    // Find the reminder
    const reminderIndex = reminders.findIndex(reminder => 
      reminder.id === reminderId && reminder.userId === userId
    );

    if (reminderIndex === -1) {
      return res.status(404).json({ 
        message: 'Reminder not found' 
      });
    }

    // Validate the reminder data (only if updating fields that need validation)
    if (Object.keys(reminderData).some(key => ['cylinderSize', 'frequency', 'lastRefillDate'].includes(key))) {
      const validation = validateReminder(reminderData);
      if (!validation.isValid) {
        return res.status(400).json({ 
          message: 'Invalid reminder data',
          errors: validation.errors
        });
      }
    }

    // Calculate next reminder date if frequency or last refill date was updated
    let nextReminderDate = reminders[reminderIndex].nextReminderDate;
    if (reminderData.frequency || reminderData.lastRefillDate) {
      const lastRefill = reminderData.lastRefillDate || reminders[reminderIndex].lastRefillDate;
      const frequency = reminderData.frequency || reminders[reminderIndex].frequency;
      nextReminderDate = calculateNextReminderDate(lastRefill, frequency);
    }

    // Update the reminder
    const updatedReminder = {
      ...reminders[reminderIndex],
      ...reminderData,
      nextReminderDate: nextReminderDate,
      updatedAt: new Date().toISOString()
    };

    reminders[reminderIndex] = updatedReminder;

    res.status(200).json({ 
      message: 'Reminder updated successfully',
      reminder: updatedReminder
    });
  } catch (error) {
    console.error('Update reminder error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the reminder' 
    });
  }
};

// Delete a reminder
const deleteReminder = async (req, res) => {
  try {
    const { userId, reminderId } = req.params;

    // Find the reminder
    const reminderIndex = reminders.findIndex(reminder => 
      reminder.id === reminderId && reminder.userId === userId
    );

    if (reminderIndex === -1) {
      return res.status(404).json({ 
        message: 'Reminder not found' 
      });
    }

    // Remove the reminder
    reminders.splice(reminderIndex, 1);

    res.status(200).json({ 
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    console.error('Delete reminder error:', error);
    res.status(500).json({ 
      message: 'An error occurred while deleting the reminder' 
    });
  }
};

// Toggle reminder status (enable/disable)
const toggleReminder = async (req, res) => {
  try {
    const { userId, reminderId } = req.params;

    // Find the reminder
    const reminderIndex = reminders.findIndex(reminder => 
      reminder.id === reminderId && reminder.userId === userId
    );

    if (reminderIndex === -1) {
      return res.status(404).json({ 
        message: 'Reminder not found' 
      });
    }

    // Toggle the enabled status
    reminders[reminderIndex] = {
      ...reminders[reminderIndex],
      enabled: !reminders[reminderIndex].enabled,
      updatedAt: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Reminder status updated successfully',
      reminder: reminders[reminderIndex]
    });
  } catch (error) {
    console.error('Toggle reminder error:', error);
    res.status(500).json({ 
      message: 'An error occurred while toggling the reminder status' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const reminderController = {
  getUserReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  toggleReminder
};

module.exports = reminderController;