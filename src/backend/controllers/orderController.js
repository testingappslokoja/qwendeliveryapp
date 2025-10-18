// Mock database for orders (in a real app, this would be a real database)
let orders = [];
let orderIdCounter = 1000; // Starting with 1000 to make IDs more realistic

const createOrder = async (req, res) => {
  try {
    // Extract and validate required fields from request body
    const { 
      userId, 
      cylinderSize, 
      quantity, 
      deliveryType 
    } = req.body;

    // Validate required fields
    if (!userId || !cylinderSize || !quantity || !deliveryType) {
      return res.status(400).json({ 
        message: 'Missing required fields: userId, cylinderSize, quantity, deliveryType' 
      });
    }

    // Validate cylinder size range (3kg to 50kg)
    if (cylinderSize < 3 || cylinderSize > 50) {
      return res.status(400).json({ 
        message: 'Cylinder size must be between 3kg and 50kg' 
      });
    }

    // Validate quantity
    if (quantity < 1) {
      return res.status(400).json({ 
        message: 'Quantity must be at least 1' 
      });
    }

    // Validate delivery type
    if (!['standard', 'express'].includes(deliveryType)) {
      return res.status(400).json({ 
        message: 'Delivery type must be either "standard" or "express"' 
      });
    }

    // Calculate prices (these should match frontend calculations)
    const pricePerKg = 1650; // ₦1,650 per kg
    const standardFee = 1500; // ₦1,500 standard delivery
    const expressFee = 2000; // ₦2,000 express delivery
    
    const cylinderPrice = cylinderSize * pricePerKg;
    const subtotal = cylinderPrice * quantity;
    const deliveryFee = deliveryType === 'express' ? expressFee : standardFee;
    const total = subtotal + deliveryFee;

    // Generate unique order ID
    const orderId = `ORDER-${++orderIdCounter}`;

    // Create order object
    const newOrder = {
      id: orderId,
      userId,
      cylinderSize,
      quantity,
      deliveryType,
      subtotal,
      deliveryFee,
      total,
      status: 'pending', // Initial status
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save order to mock database (in a real app, this would be saved to a database)
    orders.push(newOrder);

    // Return success response
    res.status(201).json({ 
      message: 'Order created successfully', 
      order: {
        orderId: newOrder.id,
        userId: newOrder.userId,
        cylinderSize: newOrder.cylinderSize,
        quantity: newOrder.quantity,
        deliveryType: newOrder.deliveryType,
        total: newOrder.total,
        status: newOrder.status,
        createdAt: newOrder.createdAt
      }
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ 
      message: 'An error occurred during order creation' 
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Find order by ID
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
      return res.status(404).json({ 
        message: 'Order not found' 
      });
    }

    // Return order details (excluding internal tracking data)
    res.status(200).json({ 
      order: {
        id: order.id,
        userId: order.userId,
        cylinderSize: order.cylinderSize,
        quantity: order.quantity,
        deliveryType: order.deliveryType,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        status: order.status,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving the order' 
    });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Find all orders for the user
    const userOrders = orders.filter(order => order.userId === userId);
    
    // Return orders sorted by creation date (newest first)
    const sortedOrders = userOrders.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.status(200).json({ 
      orders: sortedOrders.map(order => ({
        id: order.id,
        cylinderSize: order.cylinderSize,
        quantity: order.quantity,
        deliveryType: order.deliveryType,
        total: order.total,
        status: order.status,
        createdAt: order.createdAt
      }))
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving user orders' 
    });
  }
};

// For demonstration purposes
const orderController = {
  createOrder,
  getOrderById,
  getUserOrders
};

module.exports = orderController;