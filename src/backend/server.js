const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid'); // Need to install uuid: npm install uuid

const app = express();
const PORT = process.env.PORT || 3004; // Changed to 3004

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../public'))); // Serve static files from public directory

// Simple file-based database for development
const DB_DIR = path.join(__dirname, '../../db');
const USERS_FILE = path.join(DB_DIR, 'users.json');
const ORDERS_FILE = path.join(DB_DIR, 'orders.json');
const ADDRESSES_FILE = path.join(DB_DIR, 'addresses.json');
const PAYMENTS_FILE = path.join(DB_DIR, 'payments.json');
const NOTIFICATIONS_FILE = path.join(DB_DIR, 'notifications.json');
const FEEDBACK_FILE = path.join(DB_DIR, 'feedback.json');
const REMINDERS_FILE = path.join(DB_DIR, 'reminders.json');
const SUPPORT_TICKETS_FILE = path.join(DB_DIR, 'tickets.json');

// Initialize database directory and files
async function initializeDatabase() {
  try {
    // Create DB directory if it doesn't exist
    await fs.mkdir(DB_DIR, { recursive: true });
    
    // Initialize files with empty arrays if they don't exist
    const files = [
      { path: USERS_FILE, default: [] },
      { path: ORDERS_FILE, default: [] },
      { path: ADDRESSES_FILE, default: [] },
      { path: PAYMENTS_FILE, default: [] },
      { path: NOTIFICATIONS_FILE, default: [] },
      { path: FEEDBACK_FILE, default: [] },
      { path: REMINDERS_FILE, default: [] },
      { path: SUPPORT_TICKETS_FILE, default: [] }
    ];
    
    for (const file of files) {
      try {
        await fs.access(file.path);
      } catch {
        // File doesn't exist, create it with default content
        await fs.writeFile(file.path, JSON.stringify(file.default));
      }
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Database helper functions
const db = {
  async getUsers() {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async saveUsers(users) {
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
  },
  
  async getOrders() {
    const data = await fs.readFile(ORDERS_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async saveOrders(orders) {
    await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2));
  },
  
  async getAddresses() {
    const data = await fs.readFile(ADDRESSES_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async saveAddresses(addresses) {
    await fs.writeFile(ADDRESSES_FILE, JSON.stringify(addresses, null, 2));
  },
  
  async getPayments() {
    const data = await fs.readFile(PAYMENTS_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async savePayments(payments) {
    await fs.writeFile(PAYMENTS_FILE, JSON.stringify(payments, null, 2));
  },
  
  async getNotifications() {
    const data = await fs.readFile(NOTIFICATIONS_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async saveNotifications(notifications) {
    await fs.writeFile(NOTIFICATIONS_FILE, JSON.stringify(notifications, null, 2));
  },
  
  async getFeedback() {
    const data = await fs.readFile(FEEDBACK_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async saveFeedback(feedback) {
    await fs.writeFile(FEEDBACK_FILE, JSON.stringify(feedback, null, 2));
  },
  
  async getReminders() {
    const data = await fs.readFile(REMINDERS_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async saveReminders(reminders) {
    await fs.writeFile(REMINDERS_FILE, JSON.stringify(reminders, null, 2));
  },
  
  async getSupportTickets() {
    const data = await fs.readFile(SUPPORT_TICKETS_FILE, 'utf8');
    return JSON.parse(data);
  },
  
  async saveSupportTickets(tickets) {
    await fs.writeFile(SUPPORT_TICKETS_FILE, JSON.stringify(tickets, null, 2));
  }
};

// Initialize database when server starts
initializeDatabase();

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields required' });
    }
    
    const users = await db.getUsers();
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const newUser = {
      id: uuidv4(),
      name,
      email,
      password: await hashPassword(password), // In a real app, properly hash the password
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    users.push(newUser);
    await db.saveUsers(users);
    
    // Don't return password in response
    const { password: pwd, ...userWithoutPassword } = newUser;
    res.status(201).json({ 
      message: 'User registered successfully', 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }
    
    const users = await db.getUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // In a real app, compare hashed passwords
    if (user.password !== password) { // Simplified for example
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Don't return password in response
    const { password: pwd, ...userWithoutPassword } = user;
    res.status(200).json({ 
      message: 'Login successful', 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Order routes
app.post('/api/orders/create', async (req, res) => {
  try {
    const { userId, cylinderSize, quantity, deliveryType } = req.body;
    
    if (!userId || !cylinderSize || !quantity || !deliveryType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // Calculate prices
    const pricePerKg = 1650;
    const standardFee = 1500;
    const expressFee = 2000;
    
    const cylinderPrice = cylinderSize * pricePerKg;
    const subtotal = cylinderPrice * quantity;
    const deliveryFee = deliveryType === 'express' ? expressFee : standardFee;
    const total = subtotal + deliveryFee;
    
    const newOrder = {
      id: `ORDER-${Date.now()}`, // Simple ID generation
      userId,
      cylinderSize,
      quantity,
      deliveryType,
      subtotal,
      deliveryFee,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const orders = await db.getOrders();
    orders.push(newOrder);
    await db.saveOrders(orders);
    
    res.status(201).json({ 
      message: 'Order created successfully', 
      order: newOrder 
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await db.getOrders();
    const userOrders = orders.filter(order => order.userId === userId);
    
    res.status(200).json({ orders: userOrders });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Address routes
app.get('/api/addresses/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const addresses = await db.getAddresses();
    const userAddresses = addresses.filter(addr => addr.userId === userId);
    
    res.status(200).json({ addresses: userAddresses });
  } catch (error) {
    console.error('Get user addresses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/addresses/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const addressData = req.body;
    
    const newAddress = {
      id: `addr-${Date.now()}`,
      userId,
      ...addressData,
      isDefault: addressData.isDefault || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // If setting as default, update other addresses for this user to not be default
    if (newAddress.isDefault) {
      const addresses = await db.getAddresses();
      const updatedAddresses = addresses.map(addr => 
        addr.userId === userId ? { ...addr, isDefault: false } : addr
      );
      await db.saveAddresses(updatedAddresses);
      newAddress.isDefault = true;
    }
    
    const addresses = await db.getAddresses();
    addresses.push(newAddress);
    await db.saveAddresses(addresses);
    
    res.status(201).json({ 
      message: 'Address created successfully', 
      address: newAddress 
    });
  } catch (error) {
    console.error('Create address error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Payment routes
app.get('/api/payments/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const payments = await db.getPayments();
    const userPayments = payments.filter(pay => pay.userId === userId);
    
    res.status(200).json({ paymentMethods: userPayments });
  } catch (error) {
    console.error('Get user payments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/payments/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const paymentData = req.body;
    
    const newPayment = {
      id: `pm-${Date.now()}`,
      userId,
      ...paymentData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const payments = await db.getPayments();
    payments.push(newPayment);
    await db.savePayments(payments);
    
    res.status(201).json({ 
      message: 'Payment method created successfully', 
      paymentMethod: newPayment 
    });
  } catch (error) {
    console.error('Create payment method error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Notification routes
app.get('/api/notifications/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await db.getNotifications();
    const userNotifications = notifications.filter(n => n.userId === userId);
    
    res.status(200).json({ notifications: userNotifications });
  } catch (error) {
    console.error('Get user notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Feedback routes
app.get('/api/feedback/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const feedback = await db.getFeedback();
    const userFeedback = feedback.filter(f => f.userId === userId);
    
    res.status(200).json({ feedback: userFeedback });
  } catch (error) {
    console.error('Get user feedback error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reminder routes
app.get('/api/reminders/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const reminders = await db.getReminders();
    const userReminders = reminders.filter(r => r.userId === userId);
    
    res.status(200).json({ reminders: userReminders });
  } catch (error) {
    console.error('Get user reminders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Support routes
app.get('/api/support/tickets/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const tickets = await db.getSupportTickets();
    const userTickets = tickets.filter(t => t.userId === userId);
    
    res.status(200).json({ tickets: userTickets });
  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Utility function for password hashing (simplified for example)
async function hashPassword(password) {
  // In a real app, use bcrypt or similar: return bcrypt.hash(password, 12);
  // For this example, we'll just return the password as-is (NOT secure!)
  return password;
}

// Serve the index.html file for the root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
});

// Basic health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Access the application at http://localhost:${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/api/health`);
});

module.exports = app;