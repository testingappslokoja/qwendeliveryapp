import React, { useState, useEffect } from 'react';

// Driver Dashboard Component
const DriverDashboard = ({ driverId }) => {
  const [activeTab, setActiveTab] = useState('assignments'); // assignments, navigation, performance, profile
  const [assignments, setAssignments] = useState([]);
  const [driverLocation, setDriverLocation] = useState({ lat: 6.4474, lng: 3.3914 }); // Lagos coordinates
  const [driverStatus, setDriverStatus] = useState('available');
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const [loading, setLoading] = useState(true);

  // Load driver assignments
  useEffect(() => {
    const loadAssignments = async () => {
      setLoading(true);
      try {
        // In a real app, this would be an API call to fetch driver assignments
        // For this example, we'll use mock data
        const mockAssignments = [
          {
            id: 'assign-1',
            orderId: 'ORDER-1001',
            customerName: 'John Smith',
            customerAddress: '123 Main Street, Ikeja, Lagos',
            customerPhone: '+234 801 234 5678',
            status: 'pending_pickup',
            priority: 'high',
            orderValue: 3200,
            specialInstructions: 'Call on arrival, gate code 1234',
            pickupLocation: 'Gas Station, Surulere, Lagos',
            estimatedTime: '15 mins'
          },
          {
            id: 'assign-2',
            orderId: 'ORDER-1002',
            customerName: 'Mary Johnson',
            customerAddress: '456 Business Avenue, Victoria Island, Lagos',
            customerPhone: '+234 802 345 6789',
            status: 'ready',
            priority: 'normal',
            orderValue: 4850,
            specialInstructions: 'Leave at front desk if not home',
            pickupLocation: 'Gas Branch, Ikoyi, Lagos',
            estimatedTime: '25 mins'
          }
        ];
        
        setAssignments(mockAssignments);
      } finally {
        setLoading(false);
      }
    };

    loadAssignments();
  }, [driverId]);

  // Load driver performance metrics
  useEffect(() => {
    const loadPerformanceMetrics = async () => {
      // In a real app, this would be an API call
      const mockMetrics = {
        totalDeliveries: 124,
        onTimeRate: 96.8,
        averageRating: 4.7,
        hoursWorked: 42,
        thisWeekDeliveries: 18
      };
      
      setPerformanceMetrics(mockMetrics);
    };

    loadPerformanceMetrics();
  }, [driverId]);

  // Update driver location (mock implementation)
  const updateLocation = () => {
    // In a real app, this would use the device's GPS
    const newLat = driverLocation.lat + (Math.random() - 0.5) * 0.01;
    const newLng = driverLocation.lng + (Math.random() - 0.5) * 0.01;
    setDriverLocation({ lat: newLat, lng: newLng });
  };

  // Update assignment status
  const updateAssignmentStatus = async (assignmentId, newStatus) => {
    setAssignments(prev => 
      prev.map(assignment => 
        assignment.id === assignmentId 
          ? { ...assignment, status: newStatus } 
          : assignment
      )
    );
    
    // In a real app, this would be an API call
    console.log(`Assignment ${assignmentId} status updated to ${newStatus}`);
  };

  // Start navigation (mock implementation)
  const startNavigation = (destination) => {
    // In a real app, this would open the device's navigation app
    alert(`Navigating to: ${destination}`);
  };

  if (loading) {
    return <div className="driver-dashboard">Loading your assignments...</div>;
  }

  return (
    <div className="driver-dashboard">
      <div className="dashboard-header">
        <h2>Driver Dashboard</h2>
        <div className="driver-status">
          <span className={`status-indicator ${driverStatus}`}></span>
          <span>{driverStatus.replace('_', ' ')}</span>
          <select 
            value={driverStatus} 
            onChange={(e) => setDriverStatus(e.target.value)}
          >
            <option value="available">Available</option>
            <option value="on_delivery">On Delivery</option>
            <option value="break">On Break</option>
            <option value="offline">Offline</option>
          </select>
        </div>
      </div>
      
      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'assignments' ? 'active' : ''}
          onClick={() => setActiveTab('assignments')}
        >
          Assignments
        </button>
        <button 
          className={activeTab === 'navigation' ? 'active' : ''}
          onClick={() => setActiveTab('navigation')}
        >
          Navigation
        </button>
        <button 
          className={activeTab === 'performance' ? 'active' : ''}
          onClick={() => setActiveTab('performance')}
        >
          Performance
        </button>
        <button 
          className={activeTab === 'profile' ? 'active' : ''}
          onClick={() => setActiveTab('profile')}
        >
          Profile
        </button>
      </div>
      
      <div className="dashboard-content">
        {activeTab === 'assignments' && (
          <div className="assignments-tab">
            <h3>Your Assignments</h3>
            
            {assignments.length > 0 ? (
              assignments.map(assignment => (
                <div key={assignment.id} className={`assignment-card ${assignment.priority}`}>
                  <div className="assignment-header">
                    <div className="order-id">Order: {assignment.orderId}</div>
                    <div className="status-badge">{assignment.status.replace('_', ' ')}</div>
                  </div>
                  
                  <div className="assignment-details">
                    <div className="customer-info">
                      <h4>{assignment.customerName}</h4>
                      <p>{assignment.customerAddress}</p>
                      <p>Phone: {assignment.customerPhone}</p>
                    </div>
                    
                    <div className="order-info">
                      <p>Value: ₦{assignment.orderValue.toLocaleString()}</p>
                      <p>Est. Time: {assignment.estimatedTime}</p>
                    </div>
                  </div>
                  
                  {assignment.specialInstructions && (
                    <div className="special-instructions">
                      <strong>Instructions:</strong> {assignment.specialInstructions}
                    </div>
                  )}
                  
                  <div className="assignment-actions">
                    <button 
                      className="nav-btn"
                      onClick={() => startNavigation(assignment.customerAddress)}
                    >
                      Navigate
                    </button>
                    <button 
                      className="contact-btn"
                      onClick={() => {
                        // In a real app, this would initiate a call or message
                        alert(`Calling ${assignment.customerPhone}`);
                      }}
                    >
                      Call Customer
                    </button>
                    
                    {assignment.status === 'pending_pickup' && (
                      <button 
                        className="status-btn pickup"
                        onClick={() => updateAssignmentStatus(assignment.id, 'picked_up')}
                      >
                        Mark Picked Up
                      </button>
                    )}
                    
                    {assignment.status === 'picked_up' && (
                      <button 
                        className="status-btn deliver"
                        onClick={() => updateAssignmentStatus(assignment.id, 'delivered')}
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p>No active assignments. Check back later for new deliveries.</p>
            )}
          </div>
        )}
        
        {activeTab === 'navigation' && (
          <div className="navigation-tab">
            <h3>Navigation</h3>
            <div className="location-info">
              <p><strong>Current Location:</strong> {driverLocation.lat.toFixed(4)}, {driverLocation.lng.toFixed(4)}</p>
              <button onClick={updateLocation}>Update Location</button>
            </div>
            
            <div className="map-placeholder">
              <p>Map showing your location and next destination</p>
              <div className="mock-map">
                <div className="driver-marker">🚗 You</div>
                <div className="customer-marker">🏠 Next Customer</div>
                <div className="route-line"></div>
              </div>
            </div>
            
            {assignments.filter(a => a.status !== 'delivered').length > 0 && (
              <div className="next-assignment">
                <h4>Next Assignment</h4>
                <p>{assignments[0].customerAddress}</p>
                <button 
                  className="start-nav-btn"
                  onClick={() => startNavigation(assignments[0].customerAddress)}
                >
                  Start Navigation
                </button>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'performance' && (
          <div className="performance-tab">
            <h3>Performance Metrics</h3>
            
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-value">{performanceMetrics.totalDeliveries}</div>
                <div className="metric-label">Total Deliveries</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{performanceMetrics.onTimeRate}%</div>
                <div className="metric-label">On-Time Rate</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{performanceMetrics.averageRating}/5</div>
                <div className="metric-label">Avg. Rating</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{performanceMetrics.thisWeekDeliveries}</div>
                <div className="metric-label">This Week</div>
              </div>
            </div>
            
            <div className="recent-ratings">
              <h4>Recent Customer Ratings</h4>
              <div className="rating-list">
                {[5, 5, 4, 5, 4].map((rating, index) => (
                  <div key={index} className="rating-item">
                    <div className="stars">
                      {'★'.repeat(rating)}{'☆'.repeat(5-rating)}
                    </div>
                    <div className="rating-date">2 days ago</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'profile' && (
          <div className="profile-tab">
            <h3>Driver Profile</h3>
            
            <div className="profile-info">
              <div className="info-item">
                <label>ID:</label>
                <span>{driverId}</span>
              </div>
              <div className="info-item">
                <label>Name:</label>
                <span>John Deliveryman</span>
              </div>
              <div className="info-item">
                <label>Vehicle:</label>
                <span>Toyota Hiace #001</span>
              </div>
              <div className="info-item">
                <label>License:</label>
                <span>DL-2023-45678</span>
              </div>
              <div className="info-item">
                <label>Status:</label>
                <span>{driverStatus.replace('_', ' ')}</span>
              </div>
            </div>
            
            <div className="profile-actions">
              <button>Update Vehicle Info</button>
              <button>Submit Timesheet</button>
              <button>Report Issue</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboard;