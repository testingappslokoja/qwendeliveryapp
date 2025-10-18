// In-memory storage for feedback (in a real app, use a database)
let feedback = [];
let feedbackIdCounter = 1;

// Validate feedback data
const validateFeedback = (feedbackData) => {
  const errors = [];
  
  if (!feedbackData.orderId) {
    errors.push('Order ID is required');
  }
  
  if (typeof feedbackData.rating !== 'number' || feedbackData.rating < 1 || feedbackData.rating > 5) {
    errors.push('Rating must be a number between 1 and 5');
  }
  
  if (!feedbackData.comment || feedbackData.comment.trim().length < 10) {
    errors.push('Comment must be at least 10 characters');
  }
  
  if (feedbackData.comment && feedbackData.comment.length > 500) {
    errors.push('Comment must be no more than 500 characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Get all feedback for a user
const getUserFeedback = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Filter feedback for this user
    const userFeedback = feedback
      .filter(fb => fb.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // Sort by newest first

    res.status(200).json({ feedback: userFeedback });
  } catch (error) {
    console.error('Get user feedback error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving feedback' 
    });
  }
};

// Get feedback for a specific order
const getOrderFeedback = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Find feedback for this order
    const orderFeedback = feedback.find(fb => fb.orderId === orderId);
    
    if (!orderFeedback) {
      return res.status(404).json({ 
        message: 'No feedback found for this order' 
      });
    }

    res.status(200).json({ feedback: orderFeedback });
  } catch (error) {
    console.error('Get order feedback error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving feedback' 
    });
  }
};

// Create new feedback
const createFeedback = async (req, res) => {
  try {
    const { userId } = req.params;
    const feedbackData = req.body;

    // Validate the feedback data
    const validation = validateFeedback(feedbackData);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid feedback data',
        errors: validation.errors
      });
    }

    // Check if feedback already exists for this order
    const existingFeedback = feedback.find(fb => fb.orderId === feedbackData.orderId);
    if (existingFeedback) {
      return res.status(409).json({ 
        message: 'Feedback already exists for this order. Use update to modify existing feedback.' 
      });
    }

    // Create new feedback
    const newFeedback = {
      id: `feedback-${++feedbackIdCounter}`,
      userId,
      ...feedbackData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Add to the list
    feedback.push(newFeedback);

    res.status(201).json({ 
      message: 'Feedback submitted successfully',
      feedback: newFeedback
    });
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ 
      message: 'An error occurred while submitting feedback' 
    });
  }
};

// Update existing feedback
const updateFeedback = async (req, res) => {
  try {
    const { userId, feedbackId } = req.params;
    const feedbackData = req.body;

    // Find the feedback
    const feedbackIndex = feedback.findIndex(fb => 
      fb.id === feedbackId && fb.userId === userId
    );

    if (feedbackIndex === -1) {
      return res.status(404).json({ 
        message: 'Feedback not found' 
      });
    }

    // Validate the feedback data
    const validation = validateFeedback(feedbackData);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid feedback data',
        errors: validation.errors
      });
    }

    // Update the feedback
    const updatedFeedback = {
      ...feedback[feedbackIndex],
      ...feedbackData,
      updatedAt: new Date().toISOString()
    };

    feedback[feedbackIndex] = updatedFeedback;

    res.status(200).json({ 
      message: 'Feedback updated successfully',
      feedback: updatedFeedback
    });
  } catch (error) {
    console.error('Update feedback error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating feedback' 
    });
  }
};

// Delete feedback
const deleteFeedback = async (req, res) => {
  try {
    const { userId, feedbackId } = req.params;

    // Find the feedback
    const feedbackIndex = feedback.findIndex(fb => 
      fb.id === feedbackId && fb.userId === userId
    );

    if (feedbackIndex === -1) {
      return res.status(404).json({ 
        message: 'Feedback not found' 
      });
    }

    // Remove the feedback
    feedback.splice(feedbackIndex, 1);

    res.status(200).json({ 
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    console.error('Delete feedback error:', error);
    res.status(500).json({ 
      message: 'An error occurred while deleting feedback' 
    });
  }
};

// Get average rating for a driver
const getDriverAverageRating = async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // Find all feedback for orders associated with this driver
    // In a real app, this would require linking orders to drivers
    // For this example, we'll assume the structure exists
    const driverFeedback = feedback.filter(fb => {
      // This is a simplified check - in reality you would need to get the driver 
      // associated with the order
      // return fb.order.driverId === driverId;
      return true; // All feedback for demo purposes
    });
    
    if (driverFeedback.length === 0) {
      return res.status(404).json({ 
        message: 'No feedback found for this driver' 
      });
    }

    // Calculate average rating
    const totalRating = driverFeedback.reduce((sum, fb) => sum + fb.rating, 0);
    const averageRating = totalRating / driverFeedback.length;

    res.status(200).json({ 
      driverId,
      averageRating: parseFloat(averageRating.toFixed(2)),
      totalReviews: driverFeedback.length
    });
  } catch (error) {
    console.error('Get driver average rating error:', error);
    res.status(500).json({ 
      message: 'An error occurred while calculating average rating' 
    });
  }
};

// Get average rating for the service overall
const getServiceAverageRating = async (req, res) => {
  try {
    if (feedback.length === 0) {
      return res.status(200).json({ 
        averageRating: 0,
        totalReviews: 0
      });
    }

    // Calculate average rating
    const totalRating = feedback.reduce((sum, fb) => sum + fb.rating, 0);
    const averageRating = totalRating / feedback.length;

    res.status(200).json({ 
      averageRating: parseFloat(averageRating.toFixed(2)),
      totalReviews: feedback.length
    });
  } catch (error) {
    console.error('Get service average rating error:', error);
    res.status(500).json({ 
      message: 'An error occurred while calculating average rating' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const feedbackController = {
  getUserFeedback,
  getOrderFeedback,
  createFeedback,
  updateFeedback,
  deleteFeedback,
  getDriverAverageRating,
  getServiceAverageRating
};

module.exports = feedbackController;