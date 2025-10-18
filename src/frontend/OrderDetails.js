import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom'; // Assuming React Router is used

const OrderDetails = () => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { orderId } = useParams(); // Order ID from URL params

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        
        const response = await fetch(`/api/orders/${orderId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}` // Assuming JWT auth
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch order details');
        }

        const data = await response.json();
        setOrder(data.order);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending':
        return { color: '#007bff', fontWeight: 'bold' };
      case 'confirmed':
        return { color: '#28a745', fontWeight: 'bold' };
      case 'in_transit':
        return { color: '#ffc107', fontWeight: 'bold' };
      case 'delivered':
        return { color: '#17a2b8', fontWeight: 'bold' };
      case 'cancelled':
        return { color: '#dc3545', fontWeight: 'bold' };
      default:
        return { color: '#6c757d', fontWeight: 'bold' };
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return <div className="order-details">Loading order details...</div>;
  }

  if (error) {
    return <div className="order-details">Error loading order details: {error}</div>;
  }

  if (!order) {
    return <div className="order-details">Order not found</div>;
  }

  return (
    <div className="order-details">
      <h2>Order Details</h2>
      
      <div className="order-summary">
        <div className="summary-row">
          <span className="label">Order ID:</span>
          <span>{order.id}</span>
        </div>
        
        <div className="summary-row">
          <span className="label">Date:</span>
          <span>{formatDate(order.createdAt)}</span>
        </div>
        
        <div className="summary-row">
          <span className="label">Status:</span>
          <span style={getStatusStyle(order.status)} className="status">
            {order.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
      </div>
      
      <h3>Order Items</h3>
      <div className="order-items">
        <div className="item">
          <span>Gas Cylinder ({order.cylinderSize}kg x {order.quantity})</span>
          <span>₦{(order.cylinderSize * 1650 * order.quantity).toLocaleString()}</span>
        </div>
      </div>
      
      <h3>Cost Breakdown</h3>
      <div className="cost-breakdown">
        <div className="cost-row">
          <span>Subtotal:</span>
          <span>₦{order.subtotal.toLocaleString()}</span>
        </div>
        
        <div className="cost-row">
          <span>Delivery Fee ({order.deliveryType}):</span>
          <span>₦{order.deliveryFee.toLocaleString()}</span>
        </div>
        
        <div className="cost-row total">
          <span>Total:</span>
          <span>₦{order.total.toLocaleString()}</span>
        </div>
      </div>
      
      <div className="order-actions">
        <button onClick={() => window.history.back()}>Back to Order History</button>
      </div>
    </div>
  );
};

export default OrderDetails;