const express = require('express');
const { 
  getUserFeedback,
  getOrderFeedback,
  createFeedback,
  updateFeedback,
  deleteFeedback,
  getDriverAverageRating,
  getServiceAverageRating
} = require('../controllers/feedbackController');

const router = express.Router();

// GET /api/feedback/user/:userId - Get all feedback for a user
router.get('/user/:userId', getUserFeedback);

// GET /api/feedback/order/:orderId - Get feedback for a specific order
router.get('/order/:orderId', getOrderFeedback);

// POST /api/feedback/user/:userId - Create new feedback for a user
router.post('/user/:userId', createFeedback);

// PUT /api/feedback/user/:userId/:feedbackId - Update existing feedback
router.put('/user/:userId/:feedbackId', updateFeedback);

// DELETE /api/feedback/user/:userId/:feedbackId - Delete feedback
router.delete('/user/:userId/:feedbackId', deleteFeedback);

// GET /api/feedback/driver/:driverId/rating - Get average rating for a driver
router.get('/driver/:driverId/rating', getDriverAverageRating);

// GET /api/feedback/service/rating - Get average rating for the service
router.get('/service/rating', getServiceAverageRating);

module.exports = router;