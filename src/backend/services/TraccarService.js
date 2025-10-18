// Traccar Service for backend integration
const axios = require('axios');

class TraccarService {
  constructor() {
    // Using environment variables or defaults for Traccar connection
    this.baseUrl = process.env.TRACCAR_URL || 'http://localhost:8082';
    this.username = process.env.TRACCAR_USERNAME || 'admin';
    this.password = process.env.TRACCAR_PASSWORD || 'admin';
    this.token = null;
  }

  // Authenticate with Traccar server
  async authenticate() {
    try {
      const response = await axios.post(
        `${this.baseUrl}/api/session`,
        `email=${encodeURIComponent(this.username)}&password=${encodeURIComponent(this.password)}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      this.token = response.data; // Store the session token
      return this.token;
    } catch (error) {
      console.error('Traccar authentication error:', error.message);
      throw error;
    }
  }

  // Get device position from Traccar
  async getDevicePosition(deviceId) {
    if (!this.token) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`${this.baseUrl}/api/positions`, {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.username}:${this.password}`).toString('base64')}`,
        },
        params: {
          deviceId: deviceId
        }
      });

      // Return the most recent position
      if (response.data && response.data.length > 0) {
        return response.data[response.data.length - 1]; // Most recent position
      }
      return null;
    } catch (error) {
      console.error('Error fetching device position:', error.message);
      throw error;
    }
  }

  // Get all devices from Traccar
  async getDevices() {
    if (!this.token) {
      await this.authenticate();
    }

    try {
      const response = await axios.get(`${this.baseUrl}/api/devices`, {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.username}:${this.password}`).toString('base64')}`,
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching devices:', error.message);
      throw error;
    }
  }

  // Link an order to a Traccar device
  // This would be called when an order is assigned to a delivery driver
  async linkOrderToDevice(orderId, deviceId) {
    // In a real application, you would store this mapping in your database
    // For this example, we'll just log it
    console.log(`Linking order ${orderId} to device ${deviceId}`);
    
    // Here you would typically store the order-device mapping in your application database
    // This could be in a separate table or as a field in your orders table
    
    return { orderId, deviceId, linkedAt: new Date() };
  }

  // Get position for a specific order
  async getOrderPosition(orderId) {
    // In a real app, you would retrieve the device ID linked to this order from your database
    // For this example, we'll use a mock mapping
    const orderDeviceMap = {
      'ORDER-1001': 'device-1',
      'ORDER-1002': 'device-2',
      // In a real app, this mapping would come from your database
    };
    
    const deviceId = orderDeviceMap[orderId] || null;
    
    if (!deviceId) {
      throw new Error(`No device linked to order ${orderId}`);
    }
    
    return await this.getDevicePosition(deviceId);
  }
}

module.exports = TraccarService;