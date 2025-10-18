const express = require('express');
const { 
  getUserPaymentMethods,
  getPaymentMethodById,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  setDefaultPaymentMethod
} = require('../controllers/paymentController');

const router = express.Router();

// GET /api/payments/user/:userId - Get all payment methods for a user
router.get('/user/:userId', getUserPaymentMethods);

// GET /api/payments/:paymentId - Get a specific payment method
router.get('/:paymentId', getPaymentMethodById);

// POST /api/payments/user/:userId - Create a new payment method for a user
router.post('/user/:userId', createPaymentMethod);

// PUT /api/payments/user/:userId/:paymentId - Update an existing payment method
router.put('/user/:userId/:paymentId', updatePaymentMethod);

// DELETE /api/payments/user/:userId/:paymentId - Delete a payment method
router.delete('/user/:userId/:paymentId', deletePaymentMethod);

// PUT /api/payments/user/:userId/:paymentId/default - Set a payment method as default
router.put('/user/:userId/:paymentId/default', setDefaultPaymentMethod);

module.exports = router;