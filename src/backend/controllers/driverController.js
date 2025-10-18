// In-memory storage for drivers (in a real app, use a database)
let drivers = [
  {
    id: 'driver-1',
    name: 'John Deliveryman',
    rating: 4.7,
    totalDeliveries: 124,
    onTimeRate: 96.8,
    verificationStatus: 'verified',
    vehicle: 'Toyota Hiace Delivery Van #001',
    yearsExperience: 3,
    photoUrl: null,
    safetyRecord: {
      accidents: 0,
      violations: 0,
      safetyScore: 98
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'driver-2',
    name: 'Sarah Driver',
    rating: 4.9,
    totalDeliveries: 98,
    onTimeRate: 98.2,
    verificationStatus: 'verified',
    vehicle: 'Honda Odyssey #002',
    yearsExperience: 5,
    photoUrl: null,
    safetyRecord: {
      accidents: 0,
      violations: 0,
      safetyScore: 99
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'driver-3',
    name: 'Michael Roads',
    rating: 4.5,
    totalDeliveries: 142,
    onTimeRate: 94.5,
    verificationStatus: 'verified',
    vehicle: 'Nissan NV200 #003',
    yearsExperience: 4,
    photoUrl: null,
    safetyRecord: {
      accidents: 1,
      violations: 2,
      safetyScore: 92
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Get all drivers
const getAllDrivers = async (req, res) => {
  try {
    // In a real app, this might include filtering, sorting, and pagination
    const { search, rating, verified } = req.query;
    
    let filteredDrivers = [...drivers];
    
    // Apply search filter
    if (search) {
      filteredDrivers = filteredDrivers.filter(driver => 
        driver.name.toLowerCase().includes(search.toLowerCase()) ||
        driver.vehicle.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Apply rating filter
    if (rating) {
      const minRating = parseFloat(rating);
      filteredDrivers = filteredDrivers.filter(driver => driver.rating >= minRating);
    }
    
    // Apply verification filter
    if (verified === 'true') {
      filteredDrivers = filteredDrivers.filter(driver => driver.verificationStatus === 'verified');
    }
    
    res.status(200).json({ drivers: filteredDrivers });
  } catch (error) {
    console.error('Get all drivers error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving drivers' 
    });
  }
};

// Get a specific driver by ID
const getDriverById = async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // Find the driver
    const driver = drivers.find(d => d.id === driverId);
    
    if (!driver) {
      return res.status(404).json({ 
        message: 'Driver not found' 
      });
    }

    res.status(200).json({ driver });
  } catch (error) {
    console.error('Get driver by ID error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving the driver' 
    });
  }
};

// Get driver ratings and feedback
const getDriverRatings = async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // Find the driver
    const driver = drivers.find(d => d.id === driverId);
    
    if (!driver) {
      return res.status(404).json({ 
        message: 'Driver not found' 
      });
    }

    // In a real app, this would fetch feedback records linked to the driver
    // For this example, we'll return a summary of the driver's rating
    res.status(200).json({ 
      driverId,
      averageRating: driver.rating,
      totalRatings: driver.totalDeliveries,
      onTimeRate: driver.onTimeRate
    });
  } catch (error) {
    console.error('Get driver ratings error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving driver ratings' 
    });
  }
};

// Get driver performance metrics
const getDriverPerformance = async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // Find the driver
    const driver = drivers.find(d => d.id === driverId);
    
    if (!driver) {
      return res.status(404).json({ 
        message: 'Driver not found' 
      });
    }

    // Return performance metrics
    res.status(200).json({ 
      driverId,
      totalDeliveries: driver.totalDeliveries,
      onTimeRate: driver.onTimeRate,
      safetyScore: driver.safetyRecord.safetyScore,
      yearsExperience: driver.yearsExperience,
      verificationStatus: driver.verificationStatus
    });
  } catch (error) {
    console.error('Get driver performance error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving driver performance' 
    });
  }
};

// Update driver information
const updateDriver = async (req, res) => {
  try {
    const { driverId } = req.params;
    const updateData = req.body;

    // Find the driver
    const driverIndex = drivers.findIndex(d => d.id === driverId);
    
    if (driverIndex === -1) {
      return res.status(404).json({ 
        message: 'Driver not found' 
      });
    }

    // Update the driver
    const updatedDriver = {
      ...drivers[driverIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    drivers[driverIndex] = updatedDriver;

    res.status(200).json({ 
      message: 'Driver updated successfully',
      driver: updatedDriver
    });
  } catch (error) {
    console.error('Update driver error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the driver' 
    });
  }
};

// Get top-rated drivers
const getTopRatedDrivers = async (req, res) => {
  try {
    // Get query parameters for filters
    const { limit = 10, verified = 'true' } = req.query;
    
    // Filter and sort drivers
    let filteredDrivers = [...drivers];
    
    if (verified === 'true') {
      filteredDrivers = filteredDrivers.filter(driver => driver.verificationStatus === 'verified');
    }
    
    // Sort by rating (descending) and then by delivery count (descending)
    filteredDrivers.sort((a, b) => {
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      return b.totalDeliveries - a.totalDeliveries;
    });
    
    // Limit the results
    const topDrivers = filteredDrivers.slice(0, parseInt(limit));

    res.status(200).json({ 
      drivers: topDrivers,
      total: topDrivers.length
    });
  } catch (error) {
    console.error('Get top-rated drivers error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving top-rated drivers' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const driverController = {
  getAllDrivers,
  getDriverById,
  getDriverRatings,
  getDriverPerformance,
  updateDriver,
  getTopRatedDrivers
};

module.exports = driverController;