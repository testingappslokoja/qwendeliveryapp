const express = require('express');
const { createOrder, getOrderById, getUserOrders } = require('../controllers/orderController');

const router = express.Router();

// POST /api/orders/create - Create a new order
router.post('/create', createOrder);

// GET /api/orders/:orderId - Get a specific order by ID
router.get('/:orderId', getOrderById);

// GET /api/orders/user/:userId - Get all orders for a specific user
router.get('/user/:userId', getUserOrders);

module.exports = router;