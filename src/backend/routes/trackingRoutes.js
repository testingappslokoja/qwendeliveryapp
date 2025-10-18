const express = require('express');
const { 
  getOrderTracking, 
  getUserTracking, 
  linkOrderToDevice 
} = require('../controllers/trackingController');

const router = express.Router();

// GET /api/tracking/order/:orderId - Get tracking information for a specific order
router.get('/order/:orderId', getOrderTracking);

// GET /api/tracking/user/:userId - Get all tracked orders for a user
router.get('/user/:userId', getUserTracking);

// POST /api/tracking/link - Link an order to a device (admin/internal use)
router.post('/link', linkOrderToDevice);

module.exports = router;