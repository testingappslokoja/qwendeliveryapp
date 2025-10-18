const express = require('express');
const { 
  scheduleDelivery,
  rescheduleDelivery,
  cancelScheduledDelivery,
  getScheduledDelivery,
  getAvailableTimeSlots
} = require('../controllers/schedulingController');

const router = express.Router();

// POST /api/scheduling/:orderId/schedule - Schedule a delivery for an order
router.post('/:orderId/schedule', scheduleDelivery);

// PUT /api/scheduling/:orderId/reschedule - Reschedule a delivery
router.put('/:orderId/reschedule', rescheduleDelivery);

// PUT /api/scheduling/:orderId/cancel - Cancel a scheduled delivery
router.put('/:orderId/cancel', cancelScheduledDelivery);

// GET /api/scheduling/:orderId - Get scheduled delivery for an order
router.get('/:orderId', getScheduledDelivery);

// GET /api/scheduling/available-slots - Get available time slots for scheduling
router.get('/available-slots', getAvailableTimeSlots);

module.exports = router;