const express = require('express');
const { 
  getDriverAssignments,
  getAssignmentById,
  updateAssignmentStatus,
  updateDriverLocation,
  getDriverLocation,
  getDriverPerformance,
  updateDriverStatus,
  reportIssue
} = require('../controllers/driverAppController');

const router = express.Router();

// GET /api/drivers/:driverId/assignments - Get all assignments for a driver
router.get('/:driverId/assignments', getDriverAssignments);

// GET /api/drivers/assignments/:assignmentId - Get a specific assignment
router.get('/assignments/:assignmentId', getAssignmentById);

// PUT /api/drivers/assignments/:assignmentId/status - Update assignment status
router.put('/assignments/:assignmentId/status', updateAssignmentStatus);

// PUT /api/drivers/:driverId/location - Update driver's location
router.put('/:driverId/location', updateDriverLocation);

// GET /api/drivers/:driverId/location - Get driver's current location
router.get('/:driverId/location', getDriverLocation);

// GET /api/drivers/:driverId/performance - Get driver's performance metrics
router.get('/:driverId/performance', getDriverPerformance);

// PUT /api/drivers/:driverId/status - Update driver's availability status
router.put('/:driverId/status', updateDriverStatus);

// POST /api/drivers/:driverId/issues - Report an issue
router.post('/:driverId/issues', reportIssue);

module.exports = router;