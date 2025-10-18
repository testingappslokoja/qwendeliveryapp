// In-memory storage for driver assignments (in a real app, use a database)
let driverAssignments = [];
let driverLocations = {};
let driverIdCounter = 1000;

// Get assignments for a driver
const getDriverAssignments = async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // Filter assignments for this driver
    const driverAssignmentsList = driverAssignments
      .filter(assignment => assignment.driverId === driverId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)); // Sort by oldest first

    res.status(200).json({ assignments: driverAssignmentsList });
  } catch (error) {
    console.error('Get driver assignments error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving assignments' 
    });
  }
};

// Get a specific assignment
const getAssignmentById = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    
    // Find the assignment
    const assignment = driverAssignments.find(a => a.id === assignmentId);
    
    if (!assignment) {
      return res.status(404).json({ 
        message: 'Assignment not found' 
      });
    }

    res.status(200).json({ assignment });
  } catch (error) {
    console.error('Get assignment by ID error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving the assignment' 
    });
  }
};

// Update an assignment status
const updateAssignmentStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { status, location } = req.body;

    // Find the assignment
    const assignmentIndex = driverAssignments.findIndex(a => a.id === assignmentId);
    
    if (assignmentIndex === -1) {
      return res.status(404).json({ 
        message: 'Assignment not found' 
      });
    }

    // Validate status
    const validStatuses = ['pending_pickup', 'picked_up', 'in_transit', 'delivered', 'failed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be one of: pending_pickup, picked_up, in_transit, delivered, failed' 
      });
    }

    // Update the assignment
    const updatedAssignment = {
      ...driverAssignments[assignmentIndex],
      status,
      updatedAt: new Date().toISOString()
    };

    driverAssignments[assignmentIndex] = updatedAssignment;

    // If location is provided, update driver's location
    if (location) {
      const driverId = driverAssignments[assignmentIndex].driverId;
      driverLocations[driverId] = {
        ...location,
        timestamp: new Date().toISOString()
      };
    }

    res.status(200).json({ 
      message: 'Assignment status updated successfully',
      assignment: updatedAssignment
    });
  } catch (error) {
    console.error('Update assignment status error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the assignment status' 
    });
  }
};

// Update driver location
const updateDriverLocation = async (req, res) => {
  try {
    const { driverId } = req.params;
    const { lat, lng, accuracy } = req.body;

    // Validate coordinates
    if (typeof lat !== 'number' || typeof lng !== 'number' || 
        lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ 
        message: 'Invalid latitude or longitude' 
      });
    }

    // Update the driver's location
    driverLocations[driverId] = {
      lat,
      lng,
      accuracy: accuracy || null,
      timestamp: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Location updated successfully',
      location: driverLocations[driverId]
    });
  } catch (error) {
    console.error('Update driver location error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the location' 
    });
  }
};

// Get driver's current location
const getDriverLocation = async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // Get the driver's location
    const location = driverLocations[driverId];
    
    if (!location) {
      return res.status(404).json({ 
        message: 'Location not found for this driver' 
      });
    }

    res.status(200).json({ location });
  } catch (error) {
    console.error('Get driver location error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving the location' 
    });
  }
};

// Get driver performance metrics
const getDriverPerformance = async (req, res) => {
  try {
    const { driverId } = req.params;
    
    // In a real app, this would aggregate data from multiple sources
    // For this example, we'll calculate metrics based on the driver's assignments
    
    const driverAssignmentsList = driverAssignments.filter(a => a.driverId === driverId);
    
    if (driverAssignmentsList.length === 0) {
      return res.status(200).json({ 
        driverId,
        totalDeliveries: 0,
        onTimeRate: 0,
        averageRating: 0,
        hoursWorked: 0,
        completedDeliveries: 0
      });
    }

    // Calculate metrics
    const completedDeliveries = driverAssignmentsList.filter(a => a.status === 'delivered').length;
    const totalDeliveries = driverAssignmentsList.length;
    
    // Calculate on-time rate (in a real app, this would be based on actual vs promised delivery times)
    const onTimeRate = Math.round((completedDeliveries / totalDeliveries) * 100);
    
    // Average rating calculation would come from feedback system
    // For this example, we'll use a mock value
    const averageRating = 4.7;
    
    // Hours worked would come from tracking system
    const hoursWorked = 40; // Mock value

    res.status(200).json({ 
      driverId,
      totalDeliveries: totalDeliveries,
      onTimeRate,
      averageRating,
      hoursWorked,
      completedDeliveries
    });
  } catch (error) {
    console.error('Get driver performance error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving performance metrics' 
    });
  }
};

// Update driver availability status
const updateDriverStatus = async (req, res) => {
  try {
    const { driverId } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['available', 'on_delivery', 'break', 'offline'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be one of: available, on_delivery, break, offline' 
      });
    }

    // In a real app, we would update the driver's status in the database
    // For this example, we'll just return success
    
    res.status(200).json({ 
      message: 'Driver status updated successfully',
      driverId,
      status
    });
  } catch (error) {
    console.error('Update driver status error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the driver status' 
    });
  }
};

// Report an issue with a delivery
const reportIssue = async (req, res) => {
  try {
    const { driverId } = req.params;
    const { assignmentId, issueType, description } = req.body;

    // Validate required fields
    if (!assignmentId || !issueType || !description) {
      return res.status(400).json({ 
        message: 'Assignment ID, issue type, and description are required' 
      });
    }

    // In a real app, this would create a support ticket or alert the operations team
    // For this example, we'll just log the issue
    
    const report = {
      id: `issue-${Date.now()}`,
      driverId,
      assignmentId,
      issueType,
      description,
      timestamp: new Date().toISOString()
    };

    console.log('Issue reported:', report);

    res.status(201).json({ 
      message: 'Issue reported successfully',
      report
    });
  } catch (error) {
    console.error('Report issue error:', error);
    res.status(500).json({ 
      message: 'An error occurred while reporting the issue' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const driverAppController = {
  getDriverAssignments,
  getAssignmentById,
  updateAssignmentStatus,
  updateDriverLocation,
  getDriverLocation,
  getDriverPerformance,
  updateDriverStatus,
  reportIssue
};

module.exports = driverAppController;