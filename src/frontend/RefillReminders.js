import React, { useState, useEffect } from 'react';

const RefillReminders = ({ userId, onOrderNow }) => {
  const [reminders, setReminders] = useState([]);
  const [usageHistory, setUsageHistory] = useState([]);
  const [newReminder, setNewReminder] = useState({
    cylinderSize: 12.5, // Average cylinder size
    frequency: 'monthly',
    enabled: true,
    lastRefillDate: new Date().toISOString().split('T')[0]
  });
  const [suggestedInterval, setSuggestedInterval] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock usage history (in a real app, this would be fetched from the backend)
  useEffect(() => {
    // In a real app, this would be an API call to fetch usage history
    const mockUsageHistory = [
      {
        id: 'usage-1',
        startDate: '2023-01-01',
        endDate: '2023-01-15',
        cylinderSize: 12.5,
        usageDays: 15
      },
      {
        id: 'usage-2',
        startDate: '2023-01-15',
        endDate: '2023-02-08',
        cylinderSize: 12.5,
        usageDays: 24
      },
      {
        id: 'usage-3',
        startDate: '2023-02-08',
        endDate: '2023-03-02',
        cylinderSize: 12.5,
        usageDays: 22
      }
    ];
    
    setUsageHistory(mockUsageHistory);
    
    // Calculate suggested interval based on usage history
    if (mockUsageHistory.length > 0) {
      const avgUsageDays = mockUsageHistory.reduce((sum, usage) => sum + usage.usageDays, 0) / mockUsageHistory.length;
      let interval = 'monthly';
      
      if (avgUsageDays < 10) {
        interval = 'weekly';
      } else if (avgUsageDays < 20) {
        interval = 'bi-weekly';
      }
      
      setSuggestedInterval(interval);
    }
    
    setLoading(false);
  }, [userId]);

  // Calculate next reminder date
  const calculateNextReminder = (lastRefill, frequency) => {
    const date = new Date(lastRefill);
    
    switch (frequency) {
      case 'weekly':
        date.setDate(date.getDate() + 7);
        break;
      case 'bi-weekly':
        date.setDate(date.getDate() + 14);
        break;
      case 'monthly':
        date.setMonth(date.getMonth() + 1);
        break;
      default:
        date.setMonth(date.getMonth() + 1);
    }
    
    return date.toISOString().split('T')[0];
  };

  // Validate form
  const validateForm = () => {
    if (!newReminder.cylinderSize) {
      setError('Cylinder size is required');
      return false;
    }
    
    if (!['weekly', 'bi-weekly', 'monthly'].includes(newReminder.frequency)) {
      setError('Invalid frequency selected');
      return false;
    }
    
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      // In a real app, this would be an API call to create the reminder
      const newReminderObj = {
        id: `reminder-${Date.now()}`,
        userId,
        ...newReminder,
        nextReminderDate: calculateNextReminder(newReminder.lastRefillDate, newReminder.frequency),
        createdAt: new Date().toISOString()
      };
      
      setReminders(prev => [...prev, newReminderObj]);
      
      // Reset form
      setNewReminder({
        cylinderSize: 12.5,
        frequency: suggestedInterval || 'monthly',
        enabled: true,
        lastRefillDate: new Date().toISOString().split('T')[0]
      });
      
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Toggle reminder status
  const toggleReminder = async (reminderId) => {
    try {
      // In a real app, this would be an API call to update the reminder
      setReminders(prev => 
        prev.map(reminder => 
          reminder.id === reminderId 
            ? { ...reminder, enabled: !reminder.enabled } 
            : reminder
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete reminder
  const deleteReminder = async (reminderId) => {
    if (!window.confirm('Are you sure you want to delete this reminder?')) {
      return;
    }
    
    try {
      // In a real app, this would be an API call to delete the reminder
      setReminders(prev => prev.filter(reminder => reminder.id !== reminderId));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="refill-reminders">Loading reminders...</div>;
  }

  if (error) {
    return <div className="refill-reminders">Error: {error}</div>;
  }

  return (
    <div className="refill-reminders">
      <h2>Refill Reminders</h2>
      
      <div className="usage-info">
        <h3>Usage History</h3>
        {usageHistory.length > 0 ? (
          <div className="usage-summary">
            <p>Based on your usage history, your average cylinder lasts approximately 
              <strong> {(usageHistory.reduce((sum, usage) => sum + usage.usageDays, 0) / usageHistory.length).toFixed(1)} days</strong>.
            </p>
            {suggestedInterval && (
              <p>Suggested reminder frequency: <strong>{suggestedInterval}</strong></p>
            )}
          </div>
        ) : (
          <p>No usage history available. Start by placing an order to track your usage.</p>
        )}
      </div>
      
      <div className="create-reminder">
        <h3>Set Up New Reminder</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="cylinderSize">Cylinder Size (kg):</label>
            <select
              id="cylinderSize"
              value={newReminder.cylinderSize}
              onChange={(e) => setNewReminder({...newReminder, cylinderSize: parseFloat(e.target.value)})}
            >
              <option value="3">3 kg</option>
              <option value="5">5 kg</option>
              <option value="6">6 kg</option>
              <option value="9">9 kg</option>
              <option value="12.5">12.5 kg</option>
              <option value="25">25 kg</option>
              <option value="50">50 kg</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="frequency">Refill Frequency:</label>
            <select
              id="frequency"
              value={newReminder.frequency}
              onChange={(e) => setNewReminder({...newReminder, frequency: e.target.value})}
            >
              <option value="weekly">Weekly</option>
              <option value="bi-weekly">Every 2 weeks</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="lastRefillDate">Last Refill Date:</label>
            <input
              type="date"
              id="lastRefillDate"
              value={newReminder.lastRefillDate}
              onChange={(e) => setNewReminder({...newReminder, lastRefillDate: e.target.value})}
            />
          </div>
          
          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={newReminder.enabled}
                onChange={(e) => setNewReminder({...newReminder, enabled: e.target.checked})}
              />
              Enable reminder notifications
            </label>
          </div>
          
          <button type="submit">Set Reminder</button>
        </form>
      </div>
      
      {reminders.length > 0 && (
        <div className="reminders-list">
          <h3>Active Reminders</h3>
          {reminders.map(reminder => (
            <div key={reminder.id} className="reminder-card">
              <div className="reminder-info">
                <p><strong>Size:</strong> {reminder.cylinderSize} kg</p>
                <p><strong>Frequency:</strong> {reminder.frequency}</p>
                <p><strong>Next Reminder:</strong> {reminder.nextReminderDate}</p>
                <p><strong>Status:</strong> <span className={reminder.enabled ? 'status-active' : 'status-inactive'}>
                  {reminder.enabled ? 'Active' : 'Inactive'}
                </span></p>
              </div>
              
              <div className="reminder-actions">
                <button 
                  className={`toggle-btn ${reminder.enabled ? 'disable' : 'enable'}`}
                  onClick={() => toggleReminder(reminder.id)}
                >
                  {reminder.enabled ? 'Disable' : 'Enable'}
                </button>
                
                <button 
                  className="delete-btn"
                  onClick={() => deleteReminder(reminder.id)}
                >
                  Delete
                </button>
                
                <button 
                  className="order-btn"
                  onClick={() => onOrderNow && onOrderNow(reminder.cylinderSize)}
                >
                  Order Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RefillReminders;