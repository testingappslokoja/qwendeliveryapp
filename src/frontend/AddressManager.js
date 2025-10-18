import React, { useState, useEffect } from 'react';

const AddressManager = ({ userId, selectedAddressId, onAddressSelect }) => {
  const [addresses, setAddresses] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(null); // ID of address being edited
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Form state
  const [addressForm, setAddressForm] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    isDefault: false,
    label: '' // e.g., "Home", "Work", "Apartment"
  });

  // Load addresses on component mount
  useEffect(() => {
    loadAddresses();
  }, [userId]);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      
      // In a real app, this would be an API call to fetch addresses
      // For this example, we'll use mock data
      const mockAddresses = [
        {
          id: 'addr-1',
          userId: 'user-123',
          label: 'Home',
          street: '123 Main Street',
          city: 'Lagos',
          state: 'Lagos',
          zipCode: '100001',
          country: 'Nigeria',
          isDefault: true,
          createdAt: new Date().toISOString()
        },
        {
          id: 'addr-2',
          userId: 'user-123',
          label: 'Work',
          street: '456 Business Avenue',
          city: 'Lagos',
          state: 'Lagos',
          zipCode: '100002',
          country: 'Nigeria',
          isDefault: false,
          createdAt: new Date().toISOString()
        }
      ];
      
      setAddresses(mockAddresses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (formData) => {
    const errors = {};
    
    if (!formData.label.trim()) {
      errors.label = 'Label is required (e.g., Home, Work)';
    }
    
    if (!formData.street.trim()) {
      errors.street = 'Street address is required';
    }
    
    if (!formData.city.trim()) {
      errors.city = 'City is required';
    }
    
    if (!formData.state.trim()) {
      errors.state = 'State is required';
    }
    
    if (!formData.zipCode.trim()) {
      errors.zipCode = 'ZIP/Postal code is required';
    }
    
    if (!formData.country.trim()) {
      errors.country = 'Country is required';
    }
    
    return errors;
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    
    const errors = validateForm(addressForm);
    if (Object.keys(errors).length > 0) {
      setError(JSON.stringify(errors));
      return;
    }

    try {
      // In a real app, this would be an API call to add the address
      const newAddress = {
        id: `addr-${Date.now()}`,
        userId,
        ...addressForm,
        createdAt: new Date().toISOString()
      };

      // Add to the list of addresses
      setAddresses(prev => [...prev, newAddress]);
      
      // If this is the first address, make it default
      if (addresses.length === 0) {
        setAddresses(prev => 
          prev.map(addr => ({
            ...addr,
            isDefault: addr.id === newAddress.id
          }))
        );
      }
      
      // Reset form and exit add mode
      setAddressForm({
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
        isDefault: false,
        label: ''
      });
      setIsAdding(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateAddress = async (e) => {
    e.preventDefault();
    
    const errors = validateForm(addressForm);
    if (Object.keys(errors).length > 0) {
      setError(JSON.stringify(errors));
      return;
    }

    try {
      // In a real app, this would be an API call to update the address
      setAddresses(prev => 
        prev.map(addr => 
          addr.id === isEditing ? { ...addr, ...addressForm } : addr
        )
      );
      
      // Exit edit mode
      setIsEditing(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return;
    }
    
    try {
      // In a real app, this would be an API call to delete the address
      setAddresses(prev => prev.filter(addr => addr.id !== addressId));
      
      // If the deleted address was selected for an order, clear the selection
      if (selectedAddressId === addressId) {
        onAddressSelect(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      // In a real app, this would be an API call to set the default address
      setAddresses(prev => 
        prev.map(addr => ({
          ...addr,
          isDefault: addr.id === addressId
        }))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (address) => {
    setAddressForm({
      label: address.label || '',
      street: address.street,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country,
      isDefault: address.isDefault
    });
    setIsEditing(address.id);
  };

  const cancelEdit = () => {
    setIsEditing(null);
    // Reset form to clear any validation errors
    setAddressForm({
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      isDefault: false,
      label: ''
    });
  };

  if (loading) {
    return <div className="address-manager">Loading addresses...</div>;
  }

  if (error) {
    return <div className="address-manager">Error: {error}</div>;
  }

  return (
    <div className="address-manager">
      <h2>Delivery Addresses</h2>
      
      {/* Address List */}
      <div className="address-list">
        <h3>Saved Addresses</h3>
        
        {addresses.length === 0 ? (
          <p>No addresses saved yet.</p>
        ) : (
          <div className="addresses-grid">
            {addresses.map(address => (
              <div 
                key={address.id} 
                className={`address-card ${address.id === selectedAddressId ? 'selected' : ''} ${address.isDefault ? 'default' : ''}`}
                onClick={() => onAddressSelect && onAddressSelect(address.id)}
              >
                <div className="address-header">
                  <span className="address-label">{address.label}</span>
                  {address.isDefault && <span className="default-badge">Default</span>}
                </div>
                
                <div className="address-details">
                  <p>{address.street}</p>
                  <p>{address.city}, {address.state} {address.zipCode}</p>
                  <p>{address.country}</p>
                </div>
                
                <div className="address-actions">
                  <button 
                    className="edit-btn" 
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(address);
                    }}
                  >
                    Edit
                  </button>
                  <button 
                    className="delete-btn" 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteAddress(address.id);
                    }}
                  >
                    Delete
                  </button>
                  {!address.isDefault && (
                    <button 
                      className="set-default-btn" 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSetDefault(address.id);
                      }}
                    >
                      Set as Default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Add/Edit Address Form */}
      {(isAdding || isEditing) && (
        <div className="address-form">
          <h3>{isEditing ? 'Edit Address' : 'Add New Address'}</h3>
          <form onSubmit={isEditing ? handleUpdateAddress : handleAddAddress}>
            <div className="form-group">
              <label htmlFor="label">Label:</label>
              <input
                type="text"
                id="label"
                value={addressForm.label}
                onChange={(e) => setAddressForm({...addressForm, label: e.target.value})}
                placeholder="e.g., Home, Work"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="street">Street Address:</label>
              <input
                type="text"
                id="street"
                value={addressForm.street}
                onChange={(e) => setAddressForm({...addressForm, street: e.target.value})}
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City:</label>
                <input
                  type="text"
                  id="city"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="state">State:</label>
                <input
                  type="text"
                  id="state"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="zipCode">ZIP/Postal Code:</label>
                <input
                  type="text"
                  id="zipCode"
                  value={addressForm.zipCode}
                  onChange={(e) => setAddressForm({...addressForm, zipCode: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="country">Country:</label>
                <input
                  type="text"
                  id="country"
                  value={addressForm.country}
                  onChange={(e) => setAddressForm({...addressForm, country: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({...addressForm, isDefault: e.target.checked})}
                />
                Set as default address
              </label>
            </div>
            
            <div className="form-actions">
              <button type="submit">
                {isEditing ? 'Update Address' : 'Add Address'}
              </button>
              {isEditing && (
                <button type="button" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}
      
      {/* Add New Address Button */}
      {!isAdding && !isEditing && (
        <button 
          className="add-address-btn" 
          onClick={() => {
            setIsAdding(true);
            setAddressForm({
              label: '',
              street: '',
              city: '',
              state: '',
              zipCode: '',
              country: '',
              isDefault: addresses.length === 0 // First address is default
            });
          }}
        >
          + Add New Address
        </button>
      )}
    </div>
  );
};

export default AddressManager;