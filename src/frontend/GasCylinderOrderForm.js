import React, { useState, useEffect } from 'react';

const GasCylinderOrderForm = () => {
  const [cylinderSize, setCylinderSize] = useState(3); // Default to 3kg
  const [quantity, setQuantity] = useState(1);
  const [deliveryType, setDeliveryType] = useState('standard'); // Default to standard
  const [pricePerKg] = useState(1650); // ₦1,650 per kg
  const [standardFee] = useState(1500); // ₦1,500 standard delivery
  const [expressFee] = useState(2000); // ₦2,000 express delivery
  const [errors, setErrors] = useState({});
  const [orderSummary, setOrderSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Generate cylinder sizes from 3kg to 50kg
  const cylinderSizes = [];
  for (let size = 3; size <= 50; size++) {
    cylinderSizes.push(size);
  }

  // Calculate prices
  const cylinderPrice = cylinderSize * pricePerKg;
  const deliveryFee = deliveryType === 'express' ? expressFee : standardFee;
  const subtotal = cylinderPrice * quantity;
  const total = subtotal + deliveryFee;

  const validateForm = () => {
    const newErrors = {};
    
    if (quantity < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      // In a real app, this would be the authenticated user ID
      const userId = 'user-123'; // Placeholder for authenticated user ID

      const orderData = {
        userId,
        cylinderSize,
        quantity,
        deliveryType,
        subtotal,
        deliveryFee,
        total,
        status: 'pending'  // Initial status
      };

      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}` // Assuming JWT auth
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (response.ok) {
        // Order created successfully
        setOrderSummary(data.order);
        // Reset form if needed
        // setCylinderSize(3);
        // setQuantity(1);
        // setDeliveryType('standard');
      } else {
        // Handle errors from backend
        setErrors({ server: data.message || 'Order creation failed' });
      }
    } catch (error) {
      setErrors({ server: 'An error occurred during order creation' });
      console.error('Order creation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="gas-cylinder-order-form">
      <h2>Order Gas Cylinder</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="cylinderSize">Cylinder Size (kg):</label>
          <select
            id="cylinderSize"
            value={cylinderSize}
            onChange={(e) => setCylinderSize(Number(e.target.value))}
            className="cylinder-size-selector"
          >
            {cylinderSizes.map(size => (
              <option key={size} value={size}>
                {size} kg
              </option>
            ))}
          </select>
          <p className="price-info">Price: ₦{cylinderPrice.toLocaleString()} (₦{pricePerKg.toLocaleString()} per kg)</p>
        </div>
        
        <div className="form-group">
          <label htmlFor="quantity">Quantity:</label>
          <input
            type="number"
            id="quantity"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className={errors.quantity ? 'error' : ''}
          />
          {errors.quantity && <span className="error-message">{errors.quantity}</span>}
        </div>
        
        <div className="form-group">
          <label>Delivery Type:</label>
          <div className="delivery-type-options">
            <label className={`delivery-option ${deliveryType === 'standard' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="deliveryType"
                value="standard"
                checked={deliveryType === 'standard'}
                onChange={(e) => setDeliveryType(e.target.value)}
              />
              <div className="delivery-details">
                <strong>Standard</strong>
                <span>₦{standardFee.toLocaleString()}</span>
              </div>
            </label>
            
            <label className={`delivery-option ${deliveryType === 'express' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="deliveryType"
                value="express"
                checked={deliveryType === 'express'}
                onChange={(e) => setDeliveryType(e.target.value)}
              />
              <div className="delivery-details">
                <strong>Express</strong>
                <span>₦{expressFee.toLocaleString()}</span>
              </div>
            </label>
          </div>
        </div>
        
        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-item">
            <span>Gas Cylinder ({cylinderSize}kg x {quantity}):</span>
            <span>₦{subtotal.toLocaleString()}</span>
          </div>
          <div className="summary-item">
            <span>Delivery Fee ({deliveryType}):</span>
            <span>₦{deliveryFee.toLocaleString()}</span>
          </div>
          <div className="summary-total">
            <span>Total:</span>
            <span>₦{total.toLocaleString()}</span>
          </div>
        </div>
        
        {errors.server && <div className="error-message server-error">{errors.server}</div>}
        
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
      
      {orderSummary && (
        <div className="order-confirmation">
          <h3>Order Confirmed!</h3>
          <p>Order ID: {orderSummary.orderId}</p>
          <p>Total Amount: ₦{orderSummary.total.toLocaleString()}</p>
          <p>Status: {orderSummary.status}</p>
          <p>Thank you for your order. Your gas cylinder will be delivered soon.</p>
        </div>
      )}
    </div>
  );
};

export default GasCylinderOrderForm;