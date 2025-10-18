import React, { useState, useEffect } from 'react';

const DeliveryScheduling = ({ order, onScheduleUpdate }) => {
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [minDate, setMinDate] = useState('');
  const [errors, setErrors] = useState({});

  // Calculate minimum date (e.g., 24 hours from now)
  useEffect(() => {
    const now = new Date();
    const minDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours from now
    setMinDate(minDate.toISOString().split('T')[0]);
  }, []);

  // Get available time slots for the selected date
  useEffect(() => {
    if (scheduledDate) {
      // In a real app, this would be fetched from the backend
      // based on the selected date and delivery capacity
      const mockSlots = [
        '09:00', '10:00', '11:00', '12:00', 
        '14:00', '15:00', '16:00', '17:00'
      ];
      setAvailableSlots(mockSlots);
      
      // If the selected time is no longer available, clear it
      if (scheduledTime && !mockSlots.includes(scheduledTime)) {
        setScheduledTime('');
      }
    } else {
      setAvailableSlots([]);
      setScheduledTime('');
    }
  }, [scheduledDate]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!scheduledDate) {
      newErrors.date = 'Please select a delivery date';
    } else {
      // Check if date is valid (not in the past)
      const selectedDate = new Date(scheduledDate);
      const now = new Date();
      const minDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours from now
      
      if (selectedDate < minDate) {
        newErrors.date = 'Delivery date must be at least 24 hours from now';
      }
    }
    
    if (!scheduledTime) {
      newErrors.time = 'Please select a delivery time';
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

    setIsScheduling(true);
    setErrors({});

    try {
      // In a real app, this would be an API call to schedule the delivery
      const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
      
      // Call the parent component's update function
      const result = await onScheduleUpdate({
        orderId: order.id,
        scheduledTime: scheduledDateTime.toISOString()
      });
      
      if (result.success) {
        alert('Delivery scheduled successfully!');
      } else {
        setErrors({ server: result.message || 'Failed to schedule delivery' });
      }
    } catch (error) {
      setErrors({ server: 'An error occurred while scheduling the delivery' });
      console.error('Scheduling error:', error);
    } finally {
      setIsScheduling(false);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="delivery-scheduling">
      <h3>Schedule Your Delivery</h3>
      
      {order?.scheduledDelivery ? (
        <div className="scheduled-info">
          <h4>Delivery is already scheduled</h4>
          <p><strong>Date:</strong> {formatDate(order.scheduledDelivery)}</p>
          <p><strong>Time:</strong> {new Date(order.scheduledDelivery).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
          
          <button 
            className="reschedule-btn"
            onClick={() => {
              // Reset to unscheduled state
              onScheduleUpdate({ orderId: order.id, scheduledTime: null });
            }}
          >
            Change Schedule
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="deliveryDate">Select Delivery Date:</label>
            <input
              type="date"
              id="deliveryDate"
              value={scheduledDate}
              min={minDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className={errors.date ? 'error' : ''}
            />
            {errors.date && <span className="error-message">{errors.date}</span>}
            <p className="help-text">Delivery must be scheduled at least 24 hours in advance</p>
          </div>
          
          {scheduledDate && (
            <div className="form-group">
              <label htmlFor="deliveryTime">Select Delivery Time:</label>
              <select
                id="deliveryTime"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className={errors.time ? 'error' : ''}
              >
                <option value="">Select a time slot</option>
                {availableSlots.map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
              {errors.time && <span className="error-message">{errors.time}</span>}
            </div>
          )}
          
          {scheduledDate && scheduledTime && (
            <div className="scheduled-preview">
              <h4>Delivery Scheduled For:</h4>
              <p><strong>Date:</strong> {formatDate(scheduledDate)}</p>
              <p><strong>Time:</strong> {scheduledTime}</p>
            </div>
          )}
          
          {errors.server && <div className="error-message server-error">{errors.server}</div>}
          
          <button type="submit" disabled={isScheduling}>
            {isScheduling ? 'Scheduling...' : 'Schedule Delivery'}
          </button>
        </form>
      )}
    </div>
  );
};

export default DeliveryScheduling;