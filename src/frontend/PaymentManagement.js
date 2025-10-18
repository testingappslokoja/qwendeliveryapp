import React, { useState, useEffect } from 'react';

// Payment Method Component
const PaymentMethod = ({ method, isSelected, onSelect, onEdit, onDelete }) => {
  const getCardType = (number) => {
    if (/^4/.test(number)) return 'Visa';
    if (/^5[1-5]/.test(number)) return 'Mastercard';
    if (/^3[47]/.test(number)) return 'Amex';
    return 'Card';
  };

  const maskNumber = (number) => {
    if (number.length < 4) return number;
    return '**** **** **** ' + number.slice(-4);
  };

  return (
    <div className={`payment-method ${isSelected ? 'selected' : ''}`}>
      <div className="method-info">
        <div className="card-type">{getCardType(method.number)}</div>
        <div className="card-number">{maskNumber(method.number)}</div>
        <div className="card-holder">{method.cardHolder}</div>
        <div className="expiry">Expires: {method.expiryMonth}/{method.expiryYear}</div>
      </div>
      
      <div className="method-actions">
        <button 
          className="select-btn" 
          onClick={() => onSelect(method.id)}
          disabled={isSelected}
        >
          {isSelected ? 'Selected' : 'Select'}
        </button>
        <button 
          className="edit-btn" 
          onClick={() => onEdit(method)}
        >
          Edit
        </button>
        <button 
          className="delete-btn" 
          onClick={() => onDelete(method.id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

// Payment Form Component
const PaymentForm = ({ paymentMethod, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    type: paymentMethod?.type || 'credit_card',
    cardHolder: paymentMethod?.cardHolder || '',
    number: paymentMethod?.number || '',
    expiryMonth: paymentMethod?.expiryMonth || '',
    expiryYear: paymentMethod?.expiryYear || '',
    cvv: paymentMethod?.cvv || '',
    isDefault: paymentMethod?.isDefault || false
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!formData.cardHolder.trim()) {
      newErrors.cardHolder = 'Card holder name is required';
    }

    if (!formData.number) {
      newErrors.number = 'Card number is required';
    } else if (!/^\d{16}$/.test(formData.number.replace(/\s/g, ''))) {
      newErrors.number = 'Card number must be 16 digits';
    }

    if (!formData.expiryMonth || !formData.expiryYear) {
      newErrors.expiry = 'Expiry date is required';
    } else {
      const month = parseInt(formData.expiryMonth);
      const year = parseInt(formData.expiryYear);
      const currentYear = new Date().getFullYear() - 2000;
      const currentMonth = new Date().getMonth() + 1;

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        newErrors.expiry = 'Expiry date cannot be in the past';
      }
    }

    if (!formData.cvv) {
      newErrors.cvv = 'CVV is required';
    } else if (!/^\d{3,4}$/.test(formData.cvv)) {
      newErrors.cvv = 'CVV must be 3-4 digits';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    // Remove sensitive data before saving
    const saveData = {
      ...formData,
      cvv: undefined // Don't save CVV
    };

    onSave(saveData);
  };

  return (
    <div className="payment-form">
      <h3>{paymentMethod ? 'Edit Payment Method' : 'Add New Payment Method'}</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="type">Payment Type:</label>
          <select
            id="type"
            value={formData.type}
            onChange={(e) => setFormData({...formData, type: e.target.value})}
          >
            <option value="credit_card">Credit Card</option>
            <option value="debit_card">Debit Card</option>
            <option value="bank_account">Bank Account</option>
            <option value="mobile_money">Mobile Money</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="cardHolder">Cardholder Name:</label>
          <input
            type="text"
            id="cardHolder"
            value={formData.cardHolder}
            onChange={(e) => setFormData({...formData, cardHolder: e.target.value})}
          />
          {errors.cardHolder && <span className="error-message">{errors.cardHolder}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="number">Card Number:</label>
          <input
            type="text"
            id="number"
            value={formData.number}
            onChange={(e) => setFormData({...formData, number: e.target.value.replace(/\D/g, '')})}
            placeholder="1234 5678 9012 3456"
            maxLength="16"
          />
          {errors.number && <span className="error-message">{errors.number}</span>}
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="expiryMonth">Expiry Month:</label>
            <input
              type="text"
              id="expiryMonth"
              value={formData.expiryMonth}
              onChange={(e) => setFormData({...formData, expiryMonth: e.target.value.replace(/\D/g, '')})}
              placeholder="MM"
              maxLength="2"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="expiryYear">Expiry Year:</label>
            <input
              type="text"
              id="expiryYear"
              value={formData.expiryYear}
              onChange={(e) => setFormData({...formData, expiryYear: e.target.value.replace(/\D/g, '')})}
              placeholder="YY"
              maxLength="2"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="cvv">CVV:</label>
            <input
              type="text"
              id="cvv"
              value={formData.cvv}
              onChange={(e) => setFormData({...formData, cvv: e.target.value.replace(/\D/g, '')})}
              placeholder="123"
              maxLength="4"
            />
            {errors.cvv && <span className="error-message">{errors.cvv}</span>}
          </div>
        </div>
        
        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={formData.isDefault}
              onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
            />
            Set as default payment method
          </label>
        </div>
        
        {errors.expiry && <div className="error-message">{errors.expiry}</div>}
        
        <div className="form-actions">
          <button type="submit">Save Payment Method</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

// Billing History Component
const BillingHistory = ({ orders }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', { 
      style: 'currency', 
      currency: 'NGN' 
    }).format(amount);
  };

  return (
    <div className="billing-history">
      <h3>Payment History</h3>
      
      {orders && orders.length > 0 ? (
        <div className="billing-list">
          {orders.map(order => (
            <div key={order.id} className="billing-item">
              <div className="billing-info">
                <div className="order-id">Order {order.id}</div>
                <div className="order-date">{formatDate(order.createdAt)}</div>
                <div className="order-amount">{formatCurrency(order.total)}</div>
                <div className="payment-status">{order.status}</div>
              </div>
              
              <div className="billing-actions">
                <button className="view-receipt-btn">View Receipt</button>
                <button className="dispute-btn">Dispute</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No billing history available.</p>
      )}
    </div>
  );
};

// Payment Management Main Component
const PaymentManagement = ({ userId }) => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [activeTab, setActiveTab] = useState('methods'); // methods, history, add
  const [selectedMethodId, setSelectedMethodId] = useState(null);
  const [editingMethod, setEditingMethod] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load payment methods
  useEffect(() => {
    const loadPaymentMethods = async () => {
      setLoading(true);
      try {
        // In a real app, this would be an API call to fetch payment methods
        // For this example, we'll use mock data
        const mockPaymentMethods = [
          {
            id: 'pm-1',
            type: 'credit_card',
            cardHolder: 'John Doe',
            number: '4532123456789012',
            expiryMonth: '12',
            expiryYear: '25',
            isDefault: true,
            createdAt: new Date().toISOString()
          },
          {
            id: 'pm-2',
            type: 'debit_card',
            cardHolder: 'John Doe',
            number: '5432123456789012',
            expiryMonth: '08',
            expiryYear: '24',
            isDefault: false,
            createdAt: new Date().toISOString()
          }
        ];
        
        setPaymentMethods(mockPaymentMethods);
        
        // Also load mock orders for billing history
        const mockOrders = [
          {
            id: 'ORDER-1001',
            total: 3200,
            status: 'paid',
            createdAt: new Date(Date.now() - 86400000).toISOString() // Yesterday
          },
          {
            id: 'ORDER-1002',
            total: 4850,
            status: 'paid',
            createdAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
          },
          {
            id: 'ORDER-1003',
            total: 2750,
            status: 'paid',
            createdAt: new Date(Date.now() - 259200000).toISOString() // 3 days ago
          }
        ];
        
        setOrders(mockOrders);
      } finally {
        setLoading(false);
      }
    };

    loadPaymentMethods();
  }, [userId]);

  const handleSavePaymentMethod = (paymentData) => {
    if (editingMethod) {
      // Update existing method
      setPaymentMethods(prev => 
        prev.map(method => 
          method.id === editingMethod.id 
            ? { ...method, ...paymentData } 
            : method
        )
      );
    } else {
      // Add new method
      const newMethod = {
        id: `pm-${Date.now()}`,
        ...paymentData,
        createdAt: new Date().toISOString()
      };
      setPaymentMethods(prev => [...prev, newMethod]);
    }
    
    setEditingMethod(null);
    setShowAddForm(false);
  };

  const handleDeleteMethod = (methodId) => {
    if (!window.confirm('Are you sure you want to delete this payment method?')) {
      return;
    }
    
    setPaymentMethods(prev => prev.filter(method => method.id !== methodId));
    
    if (selectedMethodId === methodId) {
      setSelectedMethodId(null);
    }
  };

  const handleEditMethod = (method) => {
    setEditingMethod(method);
  };

  const handleCancelForm = () => {
    setEditingMethod(null);
    setShowAddForm(false);
  };

  if (loading) {
    return <div className="payment-management">Loading payment information...</div>;
  }

  return (
    <div className="payment-management">
      <h2>Payment Methods & Billing</h2>
      
      <div className="payment-tabs">
        <button 
          className={activeTab === 'methods' ? 'active' : ''}
          onClick={() => setActiveTab('methods')}
        >
          Payment Methods
        </button>
        <button 
          className={activeTab === 'history' ? 'active' : ''}
          onClick={() => setActiveTab('history')}
        >
          Billing History
        </button>
      </div>
      
      <div className="payment-content">
        {activeTab === 'methods' && (
          <div className="payment-methods">
            <div className="methods-header">
              <h3>Saved Payment Methods</h3>
              <button 
                className="add-method-btn"
                onClick={() => {
                  setShowAddForm(true);
                  setEditingMethod(null);
                }}
              >
                + Add Payment Method
              </button>
            </div>
            
            {editingMethod && (
              <PaymentForm 
                paymentMethod={editingMethod}
                onSave={handleSavePaymentMethod}
                onCancel={handleCancelForm}
              />
            )}
            
            {showAddForm && !editingMethod && (
              <PaymentForm 
                onSave={handleSavePaymentMethod}
                onCancel={handleCancelForm}
              />
            )}
            
            {paymentMethods.length > 0 ? (
              paymentMethods.map(method => (
                <PaymentMethod 
                  key={method.id}
                  method={method}
                  isSelected={selectedMethodId === method.id}
                  onSelect={setSelectedMethodId}
                  onEdit={handleEditMethod}
                  onDelete={handleDeleteMethod}
                />
              ))
            ) : (
              <p>No payment methods saved yet.</p>
            )}
          </div>
        )}
        
        {activeTab === 'history' && (
          <BillingHistory orders={orders} />
        )}
      </div>
    </div>
  );
};

export default PaymentManagement;