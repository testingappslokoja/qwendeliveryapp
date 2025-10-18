const express = require('express');
const { 
  getUserAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
} = require('../controllers/addressController');

const router = express.Router();

// GET /api/addresses/user/:userId - Get all addresses for a user
router.get('/user/:userId', getUserAddresses);

// POST /api/addresses/user/:userId - Create a new address for a user
router.post('/user/:userId', createAddress);

// PUT /api/addresses/user/:userId/:addressId - Update an existing address
router.put('/user/:userId/:addressId', updateAddress);

// DELETE /api/addresses/user/:userId/:addressId - Delete an address
router.delete('/user/:userId/:addressId', deleteAddress);

// PUT /api/addresses/user/:userId/:addressId/default - Set an address as default
router.put('/user/:userId/:addressId/default', setDefaultAddress);

module.exports = router;