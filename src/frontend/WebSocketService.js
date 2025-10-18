// WebSocket Service for Real-time Notifications
class WebSocketService {
  constructor() {
    this.ws = null;
    this.reconnectInterval = 5000; // 5 seconds
    this.maxReconnectAttempts = 10;
    this.reconnectAttempts = 0;
    this.eventHandlers = new Map();
    this.userId = null;
  }

  // Initialize connection with user ID
  init(userId) {
    this.userId = userId;
    this.connect();
  }

  // Connect to WebSocket server
  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    // In a real application, you would get the WebSocket URL from environment variables
    const wsUrl = process.env.REACT_APP_WEBSOCKET_URL || 'ws://localhost:8080/ws';
    
    try {
      this.ws = new WebSocket(`${wsUrl}?userId=${this.userId}`);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0; // Reset reconnect attempts on successful connection
        
        // Send authentication token if needed
        // this.ws.send(JSON.stringify({ type: 'auth', token: getAuthToken() }));
      };

      this.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        this.handleMessage(data);
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        
        // Attempt to reconnect if connection was closed unexpectedly
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
          setTimeout(() => this.connect(), this.reconnectInterval);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  }

  // Handle incoming messages
  handleMessage(data) {
    const { type, payload } = data;

    // Trigger any registered event handlers for this message type
    if (this.eventHandlers.has(type)) {
      const handlers = this.eventHandlers.get(type);
      handlers.forEach(handler => handler(payload));
    }

    // Handle specific message types
    switch (type) {
      case 'order_status_update':
        this.handleOrderStatusUpdate(payload);
        break;
      case 'order_assigned':
        this.handleOrderAssigned(payload);
        break;
      case 'driver_location_update':
        this.handleDriverLocationUpdate(payload);
        break;
      default:
        console.log('Unknown message type:', type);
        break;
    }
  }

  // Handle order status update
  handleOrderStatusUpdate(payload) {
    const { orderId, status, timestamp } = payload;
    
    // In a real application, you might want to show a notification here
    this.trigger('order_status_update', { orderId, status, timestamp });
    
    // You could also trigger a browser notification here if needed
    const statusMessages = {
      pending: 'Order placed successfully! Awaiting confirmation.',
      confirmed: 'Order confirmed! Driver is on the way to pick up your gas cylinder.',
      in_transit: 'Good news! Your gas cylinder is on the way back and will be delivered soon.',
      delivered: 'Delivered! Your gas cylinder has been delivered successfully.',
      cancelled: 'Your order has been cancelled.'
    };
    
    // This is where you would call your notification service
    // For now, we'll just log it
    console.log('Order status update:', statusMessages[status] || `Order status changed to ${status}`);
  }

  handleOrderAssigned(payload) {
    const { orderId, driverInfo } = payload;
    
    this.trigger('order_assigned', { orderId, driverInfo });
    console.log(`Order ${orderId} has been assigned to driver`, driverInfo);
  }

  handleDriverLocationUpdate(payload) {
    const { orderId, location, eta } = payload;
    
    this.trigger('driver_location_update', { orderId, location, eta });
    console.log(`Driver location updated for order ${orderId}`, location, eta ? `ETA: ${eta}` : '');
  }

  // Send a message to the server
  send(type, payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    } else {
      console.error('WebSocket is not connected');
    }
  }

  // Subscribe to specific events
  on(eventType, handler) {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, new Set());
    }
    this.eventHandlers.get(eventType).add(handler);
  }

  // Unsubscribe from events
  off(eventType, handler) {
    if (this.eventHandlers.has(eventType)) {
      this.eventHandlers.get(eventType).delete(handler);
    }
  }

  // Trigger an event (for internal use)
  trigger(eventType, payload) {
    if (this.eventHandlers.has(eventType)) {
      this.eventHandlers.get(eventType).forEach(handler => {
        try {
          handler(payload);
        } catch (error) {
          console.error(`Error in ${eventType} handler:`, error);
        }
      });
    }
  }

  // Close the connection
  close() {
    if (this.ws) {
      this.ws.close(1000, 'Client disconnecting'); // 1000 indicates normal closure
    }
  }
}

export default WebSocketService;