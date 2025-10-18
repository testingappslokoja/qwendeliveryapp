const express = require('express');
const { 
  getAllDrivers,
  getDriverById,
  getDriverRatings,
  getDriverPerformance,
  updateDriver,
  getTopRatedDrivers
} = require('../controllers/driverController');

const router = express.Router();

// GET /api/drivers - Get all drivers with optional filters
router.get('/', getAllDrivers);

// GET /api/drivers/:driverId - Get a specific driver by ID
router.get('/:driverId', getDriverById);

// GET /api/drivers/:driverId/ratings - Get ratings for a specific driver
router.get('/:driverId/ratings', getDriverRatings);

// GET /api/drivers/:driverId/performance - Get performance metrics for a specific driver
router.get('/:driverId/performance', getDriverPerformance);

// PUT /api/drivers/:driverId - Update driver information
router.put('/:driverId', updateDriver);

// GET /api/drivers/top-rated - Get top-rated drivers
router.get('/top-rated', getTopRatedDrivers);

module.exports = router;