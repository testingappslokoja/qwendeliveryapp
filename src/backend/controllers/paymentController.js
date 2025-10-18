// In-memory storage for payment methods (in a real app, use a database)
let paymentMethods = [];
let paymentIdCounter = 1;

// Validate payment method data
const validatePaymentMethod = (paymentData) => {
  const errors = [];
  
  if (!paymentData.cardHolder || paymentData.cardHolder.trim().length < 2) {
    errors.push('Card holder name must be at least 2 characters');
  }
  
  if (!paymentData.number || !/^\d{16}$/.test(paymentData.number)) {
    errors.push('Card number must be 16 digits');
  }
  
  if (!paymentData.expiryMonth || !paymentData.expiryYear) {
    errors.push('Expiry date is required');
  } else {
    const month = parseInt(paymentData.expiryMonth);
    const year = parseInt(paymentData.expiryYear);
    const currentYear = new Date().getFullYear() - 2000;
    const currentMonth = new Date().getMonth() + 1;
    
    if (isNaN(month) || isNaN(year) || month < 1 || month > 12) {
      errors.push('Invalid expiry month');
    } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.push('Expiry date cannot be in the past');
    }
  }
  
  if (!paymentData.cvv || !/^\d{3,4}$/.test(paymentData.cvv)) {
    errors.push('CVV must be 3-4 digits');
  }
  
  const validTypes = ['credit_card', 'debit_card', 'bank_account', 'mobile_money'];
  if (!validTypes.includes(paymentData.type)) {
    errors.push('Invalid payment type');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Get all payment methods for a user
const getUserPaymentMethods = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Filter payment methods for this user (excluding sensitive data)
    const userPaymentMethods = paymentMethods
      .filter(method => method.userId === userId)
      .map(method => {
        // Return payment method without sensitive data like CVV
        return {
          id: method.id,
          type: method.type,
          cardHolder: method.cardHolder,
          number: method.number, // In a real app, this would be masked
          expiryMonth: method.expiryMonth,
          expiryYear: method.expiryYear,
          isDefault: method.isDefault,
          createdAt: method.createdAt,
          updatedAt: method.updatedAt
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt); // Sort by newest first

    res.status(200).json({ paymentMethods: userPaymentMethods });
  } catch (error) {
    console.error('Get user payment methods error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving payment methods' 
    });
  }
};

// Get a specific payment method
const getPaymentMethodById = async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    // Find the payment method
    const paymentMethod = paymentMethods.find(pm => pm.id === paymentId);
    
    if (!paymentMethod) {
      return res.status(404).json({ 
        message: 'Payment method not found' 
      });
    }

    // Return payment method without sensitive data
    const { cvv, ...safePaymentMethod } = paymentMethod;
    res.status(200).json({ paymentMethod: safePaymentMethod });
  } catch (error) {
    console.error('Get payment method by ID error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving the payment method' 
    });
  }
};

// Create a new payment method
const createPaymentMethod = async (req, res) => {
  try {
    const { userId } = req.params;
    const paymentData = req.body;

    // Validate the payment method data
    const validation = validatePaymentMethod(paymentData);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid payment method data',
        errors: validation.errors
      });
    }

    // Check if this should be the default payment method
    if (paymentData.isDefault) {
      // If setting as default, update other methods for this user to not be default
      paymentMethods = paymentMethods.map(method => 
        method.userId === userId 
          ? { ...method, isDefault: false } 
          : method
      );
    } else if (paymentMethods.filter(pm => pm.userId === userId && pm.isDefault).length === 0) {
      // If no default method exists and this isn't set as default, make it default
      paymentData.isDefault = true;
    }

    // Create new payment method
    const newPaymentMethod = {
      id: `pm-${++paymentIdCounter}`,
      userId,
      ...paymentData,
      // In a real app, we would tokenize the card details and not store them directly
      // For this demo, we'll just store the data as provided
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Add to the list
    paymentMethods.push(newPaymentMethod);

    // Return the payment method without sensitive data
    const { cvv, ...safePaymentMethod } = newPaymentMethod;
    res.status(201).json({ 
      message: 'Payment method created successfully',
      paymentMethod: safePaymentMethod
    });
  } catch (error) {
    console.error('Create payment method error:', error);
    res.status(500).json({ 
      message: 'An error occurred while creating the payment method' 
    });
  }
};

// Update a payment method
const updatePaymentMethod = async (req, res) => {
  try {
    const { userId, paymentId } = req.params;
    const paymentData = req.body;

    // Find the payment method
    const paymentMethodIndex = paymentMethods.findIndex(pm => 
      pm.id === paymentId && pm.userId === userId
    );

    if (paymentMethodIndex === -1) {
      return res.status(404).json({ 
        message: 'Payment method not found' 
      });
    }

    // Validate the payment method data if updating sensitive fields
    if (paymentData.number || paymentData.expiryMonth || paymentData.expiryYear || paymentData.cvv) {
      const validation = validatePaymentMethod(paymentData);
      if (!validation.isValid) {
        return res.status(400).json({ 
          message: 'Invalid payment method data',
          errors: validation.errors
        });
      }
    }

    // If setting as default, update other methods for this user to not be default
    if (paymentData.isDefault) {
      paymentMethods = paymentMethods.map(method => 
        method.userId === userId 
          ? { ...method, isDefault: false } 
          : method
      );
      paymentData.isDefault = true;
    }

    // Update the payment method
    const updatedPaymentMethod = {
      ...paymentMethods[paymentMethodIndex],
      ...paymentData,
      updatedAt: new Date().toISOString()
    };

    paymentMethods[paymentMethodIndex] = updatedPaymentMethod;

    // Return the payment method without sensitive data
    const { cvv, ...safePaymentMethod } = updatedPaymentMethod;
    res.status(200).json({ 
      message: 'Payment method updated successfully',
      paymentMethod: safePaymentMethod
    });
  } catch (error) {
    console.error('Update payment method error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the payment method' 
    });
  }
};

// Delete a payment method
const deletePaymentMethod = async (req, res) => {
  try {
    const { userId, paymentId } = req.params;

    // Find the payment method
    const paymentMethodIndex = paymentMethods.findIndex(pm => 
      pm.id === paymentId && pm.userId === userId
    );

    if (paymentMethodIndex === -1) {
      return res.status(404).json({ 
        message: 'Payment method not found' 
      });
    }

    // Remove the payment method
    paymentMethods.splice(paymentMethodIndex, 1);

    res.status(200).json({ 
      message: 'Payment method deleted successfully'
    });
  } catch (error) {
    console.error('Delete payment method error:', error);
    res.status(500).json({ 
      message: 'An error occurred while deleting the payment method' 
    });
  }
};

// Set a payment method as the default
const setDefaultPaymentMethod = async (req, res) => {
  try {
    const { userId, paymentId } = req.params;

    // Find the payment method
    const paymentMethodIndex = paymentMethods.findIndex(pm => 
      pm.id === paymentId && pm.userId === userId
    );

    if (paymentMethodIndex === -1) {
      return res.status(404).json({ 
        message: 'Payment method not found' 
      });
    }

    // Update all payment methods for this user to not be default
    paymentMethods = paymentMethods.map(method => 
      method.userId === userId 
        ? { ...method, isDefault: false } 
        : method
    );
    
    // Set the selected method as default
    paymentMethods[paymentMethodIndex] = {
      ...paymentMethods[paymentMethodIndex],
      isDefault: true,
      updatedAt: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Default payment method updated successfully',
      paymentMethod: paymentMethods[paymentMethodIndex]
    });
  } catch (error) {
    console.error('Set default payment method error:', error);
    res.status(500).json({ 
      message: 'An error occurred while setting default payment method' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const paymentController = {
  getUserPaymentMethods,
  getPaymentMethodById,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  setDefaultPaymentMethod
};

module.exports = paymentController;