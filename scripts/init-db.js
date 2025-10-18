const fs = require('fs').promises;
const path = require('path');

// Database files
const DB_DIR = path.join(__dirname, '../db');
const USERS_FILE = path.join(DB_DIR, 'users.json');
const ORDERS_FILE = path.join(DB_DIR, 'orders.json');
const ADDRESSES_FILE = path.join(DB_DIR, 'addresses.json');
const PAYMENTS_FILE = path.join(DB_DIR, 'payments.json');
const NOTIFICATIONS_FILE = path.join(DB_DIR, 'notifications.json');
const FEEDBACK_FILE = path.join(DB_DIR, 'feedback.json');
const REMINDERS_FILE = path.join(DB_DIR, 'reminders.json');
const SUPPORT_TICKETS_FILE = path.join(DB_DIR, 'tickets.json');

// Sample data
const sampleUsers = [
  {
    "id": "user-1",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "password": "password123", // In a real app, this would be hashed
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  },
  {
    "id": "user-2",
    "name": "Jane Smith",
    "email": "jane.smith@example.com",
    "password": "password456", // In a real app, this would be hashed
    "createdAt": "2023-01-02T00:00:00.000Z",
    "updatedAt": "2023-01-02T00:00:00.000Z"
  }
];

const sampleOrders = [
  {
    "id": "ORDER-1001",
    "userId": "user-1",
    "cylinderSize": 12.5,
    "quantity": 1,
    "deliveryType": "standard",
    "subtotal": 20625,
    "deliveryFee": 1500,
    "total": 22125,
    "status": "delivered",
    "createdAt": "2023-01-15T10:00:00.000Z",
    "updatedAt": "2023-01-15T12:30:00.000Z"
  },
  {
    "id": "ORDER-1002",
    "userId": "user-2",
    "cylinderSize": 6,
    "quantity": 2,
    "deliveryType": "express",
    "subtotal": 19800,
    "deliveryFee": 2000,
    "total": 21800,
    "status": "pending",
    "createdAt": "2023-01-20T14:00:00.000Z",
    "updatedAt": "2023-01-20T14:00:00.000Z"
  }
];

const sampleAddresses = [
  {
    "id": "addr-1",
    "userId": "user-1",
    "label": "Home",
    "street": "123 Main Street",
    "city": "Lagos",
    "state": "Lagos",
    "zipCode": "100001",
    "country": "Nigeria",
    "isDefault": true,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  },
  {
    "id": "addr-2",
    "userId": "user-1",
    "label": "Work",
    "street": "456 Business Avenue",
    "city": "Lagos",
    "state": "Lagos",
    "zipCode": "100002",
    "country": "Nigeria",
    "isDefault": false,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
];

const samplePayments = [
  {
    "id": "pm-1",
    "userId": "user-1",
    "type": "credit_card",
    "cardHolder": "John Doe",
    "number": "4532123456789012",
    "expiryMonth": "12",
    "expiryYear": "25",
    "isDefault": true,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
];

const sampleNotifications = [
  {
    "id": "notif-1",
    "userId": "user-1",
    "title": "Order Delivered",
    "body": "Your order has been successfully delivered",
    "type": "order",
    "read": false,
    "timestamp": "2023-01-15T12:30:00.000Z"
  }
];

const sampleFeedback = [
  {
    "id": "feedback-1",
    "userId": "user-1",
    "orderId": "ORDER-1001",
    "rating": 5,
    "comment": "Excellent service! Delivered on time and the driver was very professional.",
    "createdAt": "2023-01-16T09:00:00.000Z"
  }
];

const sampleReminders = [
  {
    "id": "reminder-1",
    "userId": "user-1",
    "cylinderSize": 12.5,
    "frequency": "monthly",
    "lastRefillDate": "2023-01-15T00:00:00.000Z",
    "nextReminderDate": "2023-02-15T00:00:00.000Z",
    "enabled": true,
    "createdAt": "2023-01-15T13:00:00.000Z"
  }
];

const sampleTickets = [
  {
    "id": "ticket-1",
    "userId": "user-1",
    "subject": "Late Delivery",
    "description": "My order was delivered 30 minutes late",
    "status": "resolved",
    "priority": "normal",
    "createdAt": "2023-01-15T13:00:00.000Z",
    "updatedAt": "2023-01-16T10:00:00.000Z"
  }
];

async function initializeDatabase() {
  try {
    // Create DB directory if it doesn't exist
    await fs.mkdir(DB_DIR, { recursive: true });
    
    // Initialize files with sample data
    await fs.writeFile(USERS_FILE, JSON.stringify(sampleUsers, null, 2));
    await fs.writeFile(ORDERS_FILE, JSON.stringify(sampleOrders, null, 2));
    await fs.writeFile(ADDRESSES_FILE, JSON.stringify(sampleAddresses, null, 2));
    await fs.writeFile(PAYMENTS_FILE, JSON.stringify(samplePayments, null, 2));
    await fs.writeFile(NOTIFICATIONS_FILE, JSON.stringify(sampleNotifications, null, 2));
    await fs.writeFile(FEEDBACK_FILE, JSON.stringify(sampleFeedback, null, 2));
    await fs.writeFile(REMINDERS_FILE, JSON.stringify(sampleReminders, null, 2));
    await fs.writeFile(SUPPORT_TICKETS_FILE, JSON.stringify(sampleTickets, null, 2));
    
    console.log('Database initialized with sample data');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Run initialization if this script is executed directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };