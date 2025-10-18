// In-memory storage for addresses (in a real app, use a database)
let addresses = [];
let addressIdCounter = 1;

// Validate address data
const validateAddress = (addressData) => {
  const errors = [];
  
  if (!addressData.label || !addressData.label.trim()) {
    errors.push('Label is required');
  }
  
  if (!addressData.street || !addressData.street.trim()) {
    errors.push('Street address is required');
  }
  
  if (!addressData.city || !addressData.city.trim()) {
    errors.push('City is required');
  }
  
  if (!addressData.state || !addressData.state.trim()) {
    errors.push('State is required');
  }
  
  if (!addressData.zipCode || !addressData.zipCode.trim()) {
    errors.push('ZIP/Postal code is required');
  }
  
  if (!addressData.country || !addressData.country.trim()) {
    errors.push('Country is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Get all addresses for a user
const getUserAddresses = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Filter addresses for this user
    const userAddresses = addresses
      .filter(address => address.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt); // Sort by newest first

    res.status(200).json({ addresses: userAddresses });
  } catch (error) {
    console.error('Get user addresses error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving addresses' 
    });
  }
};

// Create a new address
const createAddress = async (req, res) => {
  try {
    const { userId } = req.params;
    const addressData = req.body;

    // Validate the address data
    const validation = validateAddress(addressData);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid address data',
        errors: validation.errors
      });
    }

    // Check if this is the first address for the user, make it default if so
    const userAddresses = addresses.filter(addr => addr.userId === userId);
    const isDefault = userAddresses.length === 0; // First address is default

    // Create new address
    const newAddress = {
      id: `addr-${++addressIdCounter}`,
      userId,
      ...addressData,
      isDefault,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // If setting as default, update other addresses for this user to not be default
    if (isDefault || addressData.isDefault) {
      addresses = addresses.map(addr => 
        addr.userId === userId 
          ? { ...addr, isDefault: false } 
          : addr
      );
      newAddress.isDefault = true;
    }

    // Add to the list
    addresses.push(newAddress);

    res.status(201).json({ 
      message: 'Address created successfully',
      address: newAddress
    });
  } catch (error) {
    console.error('Create address error:', error);
    res.status(500).json({ 
      message: 'An error occurred while creating the address' 
    });
  }
};

// Update an existing address
const updateAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    const addressData = req.body;

    // Find the address
    const addressIndex = addresses.findIndex(addr => 
      addr.id === addressId && addr.userId === userId
    );

    if (addressIndex === -1) {
      return res.status(404).json({ 
        message: 'Address not found' 
      });
    }

    // Validate the address data
    const validation = validateAddress(addressData);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid address data',
        errors: validation.errors
      });
    }

    // Update default status if needed
    if (addressData.isDefault) {
      // If making this address default, update other addresses for this user to not be default
      addresses = addresses.map(addr => 
        addr.userId === userId 
          ? { ...addr, isDefault: false } 
          : addr
      );
      addressData.isDefault = true;
    }

    // Update the address
    const updatedAddress = {
      ...addresses[addressIndex],
      ...addressData,
      updatedAt: new Date().toISOString()
    };

    addresses[addressIndex] = updatedAddress;

    res.status(200).json({ 
      message: 'Address updated successfully',
      address: updatedAddress
    });
  } catch (error) {
    console.error('Update address error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the address' 
    });
  }
};

// Delete an address
const deleteAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;

    // Find the address
    const addressIndex = addresses.findIndex(addr => 
      addr.id === addressId && addr.userId === userId
    );

    if (addressIndex === -1) {
      return res.status(404).json({ 
        message: 'Address not found' 
      });
    }

    // Get the address to check if it's the default
    const addressToDelete = addresses[addressIndex];
    
    // Remove the address
    addresses.splice(addressIndex, 1);

    // If the deleted address was the default, and the user has other addresses,
    // make the first one the new default
    if (addressToDelete.isDefault) {
      const userOtherAddresses = addresses.filter(addr => addr.userId === userId);
      if (userOtherAddresses.length > 0) {
        // Make the first address the new default
        userOtherAddresses[0].isDefault = true;
      }
    }

    res.status(200).json({ 
      message: 'Address deleted successfully'
    });
  } catch (error) {
    console.error('Delete address error:', error);
    res.status(500).json({ 
      message: 'An error occurred while deleting the address' 
    });
  }
};

// Set an address as the default for a user
const setDefaultAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;

    // Check if the address exists and belongs to the user
    const addressIndex = addresses.findIndex(addr => 
      addr.id === addressId && addr.userId === userId
    );

    if (addressIndex === -1) {
      return res.status(404).json({ 
        message: 'Address not found' 
      });
    }

    // Update all addresses for this user to not be default
    addresses = addresses.map(addr => 
      addr.userId === userId 
        ? { ...addr, isDefault: addr.id === addressId } 
        : addr
    );

    res.status(200).json({ 
      message: 'Default address updated successfully',
      addressId
    });
  } catch (error) {
    console.error('Set default address error:', error);
    res.status(500).json({ 
      message: 'An error occurred while setting default address' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const addressController = {
  getUserAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};

module.exports = addressController;