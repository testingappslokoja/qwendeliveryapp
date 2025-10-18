import React, { useState, useEffect } from 'react';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // In a real app, this would come from the authenticated user context
  const userId = 'user-123'; // Placeholder for authenticated user ID

  useEffect(() => {
    const fetchOrderHistory = async () => {
      try {
        setLoading(true);
        
        const response = await fetch(`/api/orders/user/${userId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}` // Assuming JWT auth
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch order history');
        }

        const data = await response.json();
        setOrders(data.orders);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderHistory();
  }, [userId]);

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
    return <div className="order-history">Loading order history...</div>;
  }

  if (error) {
    return <div className="order-history">Error loading order history: {error}</div>;
  }

  return (
    <div className="order-history">
      <h2>Order History</h2>
      
      {orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven't placed any orders yet.</p>
          <button onClick={() => window.location.href = '/order'}>Place Your First Order</button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-item">
              <div className="order-header">
                <div className="order-id">Order ID: {order.id}</div>
                <div className="order-date">{formatDate(order.createdAt)}</div>
              </div>
              
              <div className="order-details">
                <div className="detail-item">
                  <span className="label">Cylinder:</span>
                  <span>{order.quantity} x {order.cylinderSize}kg</span>
                </div>
                
                <div className="detail-item">
                  <span className="label">Delivery:</span>
                  <span>{order.deliveryType === 'express' ? 'Express (₦2,000)' : 'Standard (₦1,500)'}</span>
                </div>
                
                <div className="detail-item">
                  <span className="label">Total:</span>
                  <span>₦{order.total.toLocaleString()}</span>
                </div>
                
                <div className="detail-item">
                  <span className="label">Status:</span>
                  <span style={getStatusStyle(order.status)} className="status">
                    {order.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
              
              <div className="order-actions">
                <button 
                  onClick={() => window.location.href = `/order/${order.id}`}
                  className="view-details-btn"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;