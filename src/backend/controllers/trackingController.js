const TraccarService = require('../services/TraccarService');

const traccarService = new TraccarService();

// Get tracking information for a specific order
const getOrderTracking = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Validate order ID
    if (!orderId) {
      return res.status(400).json({ 
        message: 'Order ID is required' 
      });
    }

    // Get the device position for this order
    const position = await traccarService.getOrderPosition(orderId);
    
    if (!position) {
      return res.status(404).json({ 
        message: 'No tracking information available for this order' 
      });
    }

    // Return tracking information
    res.status(200).json({ 
      orderId,
      position: {
        latitude: position.latitude,
        longitude: position.longitude,
        accuracy: position.accuracy,
        altitude: position.altitude,
        speed: position.speed,
        course: position.course,
        address: position.address,
        fixTime: position.fixTime
      }
    });
  } catch (error) {
    console.error('Get order tracking error:', error);
    
    if (error.message.includes('No device linked')) {
      return res.status(404).json({ 
        message: error.message 
      });
    }
    
    res.status(500).json({ 
      message: 'An error occurred while retrieving tracking information' 
    });
  }
};

// Get all tracked devices for a user's orders
const getUserTracking = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // In a real app, you would fetch all active orders for this user
    // For this example, we'll return a mock response
    
    // This would typically involve:
    // 1. Fetching all orders for the user
    // 2. Getting tracking info for each active order
    // 3. Returning a summary of all tracked orders
    
    const mockActiveOrders = [
      {
        orderId: 'ORDER-1001',
        status: 'in_transit',
        position: {
          latitude: 6.4512,
          longitude: 3.3927,
          fixTime: new Date().toISOString()
        }
      }
    ];
    
    res.status(200).json({ 
      userId,
      trackedOrders: mockActiveOrders
    });
  } catch (error) {
    console.error('Get user tracking error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving user tracking information' 
    });
  }
};

// Link an order to a device (for admin/internal use)
const linkOrderToDevice = async (req, res) => {
  try {
    const { orderId, deviceId } = req.body;
    
    // Validate input
    if (!orderId || !deviceId) {
      return res.status(400).json({ 
        message: 'Order ID and Device ID are required' 
      });
    }

    // Link the order to the device
    const result = await traccarService.linkOrderToDevice(orderId, deviceId);
    
    res.status(200).json({ 
      message: 'Order successfully linked to device',
      result
    });
  } catch (error) {
    console.error('Link order to device error:', error);
    res.status(500).json({ 
      message: 'An error occurred while linking order to device' 
    });
  }
};

// For demonstration purposes
const trackingController = {
  getOrderTracking,
  getUserTracking,
  linkOrderToDevice
};

module.exports = trackingController;