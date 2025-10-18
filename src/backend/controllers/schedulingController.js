// In-memory storage for order scheduling (in a real app, use a database)
let scheduledDeliveries = {};

// Validate if a delivery time is acceptable (not in the past, within business hours, etc.)
const validateDeliveryTime = (scheduledTime) => {
  const now = new Date();
  const deliveryDateTime = new Date(scheduledTime);
  
  // Check if scheduled time is in the future (with at least 2 hours advance notice)
  const minFutureTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
  if (deliveryDateTime < minFutureTime) {
    return {
      valid: false,
      error: 'Delivery must be scheduled at least 2 hours from now'
    };
  }
  
  // Check if it's a valid time of day (e.g., between 9 AM and 6 PM)
  const hours = deliveryDateTime.getHours();
  if (hours < 9 || hours > 18) { // 9 AM to 6 PM
    return {
      valid: false,
      error: 'Delivery time must be between 9 AM and 6 PM'
    };
  }
  
  // Check if it's a valid day (e.g., exclude Sundays)
  const dayOfWeek = deliveryDateTime.getDay();
  if (dayOfWeek === 0) { // Sunday
    return {
      valid: false,
      error: 'Deliveries are not available on Sundays'
    };
  }
  
  return { valid: true };
};

// Update an order with a scheduled delivery time
const scheduleDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { scheduledTime } = req.body;

    // Validate required fields
    if (!scheduledTime) {
      return res.status(400).json({ 
        message: 'Scheduled time is required' 
      });
    }

    // Validate the scheduled time
    const validation = validateDeliveryTime(scheduledTime);
    if (!validation.valid) {
      return res.status(400).json({ 
        message: validation.error 
      });
    }

    // In a real app, you would fetch the order from the database
    // For this example, we'll just store the scheduled delivery
    scheduledDeliveries[orderId] = {
      orderId,
      scheduledTime: new Date(scheduledTime).toISOString(),
      status: 'scheduled',
      createdAt: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Delivery scheduled successfully',
      scheduledDelivery: scheduledDeliveries[orderId]
    });
  } catch (error) {
    console.error('Schedule delivery error:', error);
    res.status(500).json({ 
      message: 'An error occurred while scheduling the delivery' 
    });
  }
};

// Reschedule a delivery
const rescheduleDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { scheduledTime } = req.body;

    // Validate required fields
    if (!scheduledTime) {
      return res.status(400).json({ 
        message: 'New scheduled time is required' 
      });
    }

    // Check if the order has a scheduled delivery
    if (!scheduledDeliveries[orderId]) {
      return res.status(404).json({ 
        message: 'No scheduled delivery found for this order' 
      });
    }

    // Validate the new scheduled time
    const validation = validateDeliveryTime(scheduledTime);
    if (!validation.valid) {
      return res.status(400).json({ 
        message: validation.error 
      });
    }

    // Update the scheduled delivery
    scheduledDeliveries[orderId] = {
      ...scheduledDeliveries[orderId],
      scheduledTime: new Date(scheduledTime).toISOString(),
      status: 'rescheduled',
      updatedAt: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Delivery rescheduled successfully',
      scheduledDelivery: scheduledDeliveries[orderId]
    });
  } catch (error) {
    console.error('Reschedule delivery error:', error);
    res.status(500).json({ 
      message: 'An error occurred while rescheduling the delivery' 
    });
  }
};

// Cancel a scheduled delivery
const cancelScheduledDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Check if the order has a scheduled delivery
    if (!scheduledDeliveries[orderId]) {
      return res.status(404).json({ 
        message: 'No scheduled delivery found for this order' 
      });
    }

    // Mark the scheduled delivery as cancelled
    scheduledDeliveries[orderId] = {
      ...scheduledDeliveries[orderId],
      status: 'cancelled',
      cancelledAt: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Scheduled delivery cancelled successfully',
      scheduledDelivery: scheduledDeliveries[orderId]
    });
  } catch (error) {
    console.error('Cancel scheduled delivery error:', error);
    res.status(500).json({ 
      message: 'An error occurred while cancelling the scheduled delivery' 
    });
  }
};

// Get scheduled delivery for an order
const getScheduledDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Check if the order has a scheduled delivery
    if (!scheduledDeliveries[orderId]) {
      return res.status(404).json({ 
        message: 'No scheduled delivery found for this order' 
      });
    }

    res.status(200).json({ 
      scheduledDelivery: scheduledDeliveries[orderId]
    });
  } catch (error) {
    console.error('Get scheduled delivery error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving the scheduled delivery' 
    });
  }
};

// Get available time slots for scheduling
const getAvailableTimeSlots = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ 
        message: 'Date is required' 
      });
    }

    // Validate date format
    const requestedDate = new Date(date);
    if (isNaN(requestedDate.getTime())) {
      return res.status(400).json({ 
        message: 'Invalid date format' 
      });
    }

    // Check if requested date is valid (not in the past, not a Sunday, etc.)
    const now = new Date();
    const minFutureDate = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
    if (requestedDate < minFutureDate) {
      return res.status(400).json({ 
        message: 'Date must be at least 2 hours from now' 
      });
    }

    const dayOfWeek = requestedDate.getDay();
    if (dayOfWeek === 0) { // Sunday
      return res.status(400).json({ 
        message: 'Deliveries are not available on Sundays' 
      });
    }

    // Generate available time slots (e.g., every hour from 9 AM to 6 PM)
    const availableSlots = [];
    for (let hour = 9; hour <= 18; hour++) {
      // In a real app, you would check actual capacity for each time slot
      // For this example, we'll just return all slots as available
      const timeString = hour < 10 ? `0${hour}:00` : `${hour}:00`;
      availableSlots.push(timeString);
    }

    res.status(200).json({ 
      date,
      availableSlots
    });
  } catch (error) {
    console.error('Get available time slots error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving available time slots' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const schedulingController = {
  scheduleDelivery,
  rescheduleDelivery,
  cancelScheduledDelivery,
  getScheduledDelivery,
  getAvailableTimeSlots
};

module.exports = schedulingController;