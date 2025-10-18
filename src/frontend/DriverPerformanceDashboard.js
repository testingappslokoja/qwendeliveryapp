import React, { useState, useEffect } from 'react';

// Star Rating Component (reusing from previous implementation)
const StarRating = ({ rating, editable = false }) => {
  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((starIndex) => (
        <span
          key={starIndex}
          className={`star ${starIndex <= rating ? 'filled' : 'empty'}`}
        >
          ★
        </span>
      ))}
      <span className="rating-value">{rating.toFixed(1)}/5</span>
    </div>
  );
};

// Driver Profile Component
const DriverProfile = ({ driverId, showActions = false }) => {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);

  // Load driver information
  useEffect(() => {
    const loadDriver = async () => {
      setLoading(true);
      try {
        // In a real app, this would be an API call to fetch driver information
        // For this example, we'll use mock data
        const mockDriver = {
          id: driverId || 'driver-1',
          name: 'John Deliveryman',
          rating: 4.7,
          totalDeliveries: 124,
          onTimeRate: 96.8,
          verificationStatus: 'verified',
          vehicle: 'Toyota Hiace Delivery Van #001',
          yearsExperience: 3,
          photoUrl: null, // In a real app, this would be a URL to the driver's photo
          recentFeedback: [
            {
              id: 'feedback-1',
              rating: 5,
              comment: 'Driver was very professional and respectful. Delivered safely.',
              date: new Date(Date.now() - 86400000).toISOString() // Yesterday
            },
            {
              id: 'feedback-2',
              rating: 4,
              comment: 'Good service, arrived on time as promised.',
              date: new Date(Date.now() - 172800000).toISOString() // 2 days ago
            },
            {
              id: 'feedback-3',
              rating: 5,
              comment: 'Excellent communication, very polite.',
              date: new Date(Date.now() - 259200000).toISOString() // 3 days ago
            }
          ],
          safetyRecord: {
            accidents: 0,
            violations: 0,
            safetyScore: 98
          }
        };

        setDriver(mockDriver);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDriver();
  }, [driverId]);

  if (loading) {
    return <div className="driver-profile">Loading driver information...</div>;
  }

  if (error) {
    return <div className="driver-profile">Error: {error}</div>;
  }

  if (!driver) {
    return <div className="driver-profile">Driver not found</div>;
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="driver-profile">
      <div className="driver-header">
        {driver.photoUrl ? (
          <img src={driver.photoUrl} alt={driver.name} className="driver-photo" />
        ) : (
          <div className="driver-photo-placeholder">
            <span>{driver.name.split(' ').map(n => n[0]).join('')}</span>
          </div>
        )}
        <div className="driver-info">
          <h3>{driver.name}</h3>
          <div className="driver-rating">
            <StarRating rating={driver.rating} />
            <span>({driver.totalDeliveries} deliveries)</span>
          </div>
          <div className="verification-status">
            {driver.verificationStatus === 'verified' ? (
              <span className="verified-badge">✓ Verified Driver</span>
            ) : (
              <span className="unverified-badge">Unverified</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="driver-details">
        <div className="detail-section">
          <h4>Performance Metrics</h4>
          <div className="metrics">
            <div className="metric">
              <span className="metric-value">{driver.onTimeRate}%</span>
              <span className="metric-label">On-time Rate</span>
            </div>
            <div className="metric">
              <span className="metric-value">{driver.yearsExperience} yrs</span>
              <span className="metric-label">Experience</span>
            </div>
            <div className="metric">
              <span className="metric-value">{driver.safetyRecord.safetyScore}%</span>
              <span className="metric-label">Safety Score</span>
            </div>
          </div>
        </div>
        
        <div className="detail-section">
          <h4>Vehicle Information</h4>
          <p>{driver.vehicle}</p>
        </div>
        
        <div className="detail-section">
          <h4>Safety Record</h4>
          <div className="safety-info">
            <div className="safety-item">
              <span className="safety-label">Accidents:</span>
              <span className="safety-value">{driver.safetyRecord.accidents}</span>
            </div>
            <div className="safety-item">
              <span className="safety-label">Violations:</span>
              <span className="safety-value">{driver.safetyRecord.violations}</span>
            </div>
          </div>
        </div>
        
        {driver.recentFeedback.length > 0 && (
          <div className="detail-section">
            <h4>Recent Feedback</h4>
            <div className="feedback-list">
              {driver.recentFeedback.map(feedback => (
                <div key={feedback.id} className="feedback-item">
                  <div className="feedback-rating">
                    <StarRating rating={feedback.rating} />
                    <span className="feedback-date">{formatDate(feedback.date)}</span>
                  </div>
                  <p className="feedback-comment">{feedback.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {showActions && (
        <div className="driver-actions">
          <button 
            className="request-driver-btn"
            onClick={() => setSelectedDriver(driver)}
          >
            Request This Driver
          </button>
        </div>
      )}
    </div>
  );
};

// Driver Search Component
const DriverSearch = ({ onSelectDriver }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Mock driver data
  const mockDrivers = [
    {
      id: 'driver-1',
      name: 'John Deliveryman',
      rating: 4.7,
      totalDeliveries: 124,
      onTimeRate: 96.8,
      vehicle: 'Toyota Hiace #001',
      verificationStatus: 'verified'
    },
    {
      id: 'driver-2',
      name: 'Sarah Driver',
      rating: 4.9,
      totalDeliveries: 98,
      onTimeRate: 98.2,
      vehicle: 'Honda Odyssey #002',
      verificationStatus: 'verified'
    },
    {
      id: 'driver-3',
      name: 'Michael Roads',
      rating: 4.5,
      totalDeliveries: 142,
      onTimeRate: 94.5,
      vehicle: 'Nissan NV200 #003',
      verificationStatus: 'verified'
    },
    {
      id: 'driver-4',
      name: 'David Courier',
      rating: 4.8,
      totalDeliveries: 87,
      onTimeRate: 97.1,
      vehicle: 'Toyota Hiace #004',
      verificationStatus: 'verified'
    }
  ];

  // Filter drivers based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setDrivers(mockDrivers);
      return;
    }
    
    const filtered = mockDrivers.filter(driver => 
      driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.vehicle.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    setDrivers(filtered);
  }, [searchTerm]);

  return (
    <div className="driver-search">
      <h3>Find a Driver</h3>
      <div className="search-input-container">
        <input
          type="text"
          placeholder="Search by name or vehicle..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div className="drivers-list">
        {drivers.map(driver => (
          <div key={driver.id} className="driver-card">
            <div className="driver-info">
              <h4>{driver.name}</h4>
              <div className="driver-rating">
                <StarRating rating={driver.rating} />
                <span>({driver.totalDeliveries} deliveries)</span>
              </div>
              <p className="vehicle-info">{driver.vehicle}</p>
              <p className="on-time-rate">{driver.onTimeRate}% on-time</p>
            </div>
            
            <div className="driver-actions">
              {driver.verificationStatus === 'verified' && (
                <span className="verified-badge">✓ Verified</span>
              )}
              <button 
                className="select-driver-btn"
                onClick={() => onSelectDriver && onSelectDriver(driver)}
              >
                Select
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Driver Performance Dashboard Component
const DriverPerformanceDashboard = ({ orderId, driverId }) => {
  const [activeTab, setActiveTab] = useState('profile'); // profile, search, ratings
  const [selectedDriver, setSelectedDriver] = useState(null);

  const handleSelectDriver = (driver) => {
    setSelectedDriver(driver);
    setActiveTab('profile');
  };

  return (
    <div className="driver-performance-dashboard">
      <h2>Driver Information & Performance</h2>
      
      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'profile' ? 'active' : ''}
          onClick={() => setActiveTab('profile')}
        >
          Driver Profile
        </button>
        <button 
          className={activeTab === 'search' ? 'active' : ''}
          onClick={() => setActiveTab('search')}
        >
          Find Driver
        </button>
        <button 
          className={activeTab === 'ratings' ? 'active' : ''}
          onClick={() => setActiveTab('ratings')}
        >
          Driver Ratings
        </button>
      </div>
      
      <div className="dashboard-content">
        {activeTab === 'profile' && (
          <DriverProfile 
            driverId={driverId || selectedDriver?.id} 
            showActions={!driverId} // Only show actions if not viewing a specific order's driver
          />
        )}
        
        {activeTab === 'search' && (
          <DriverSearch onSelectDriver={handleSelectDriver} />
        )}
        
        {activeTab === 'ratings' && (
          <div className="driver-ratings">
            <h3>Top Rated Drivers</h3>
            <div className="top-drivers">
              {/* This would be populated with top-rated drivers */}
              <div className="top-driver">
                <div className="driver-name">Sarah Driver</div>
                <StarRating rating={4.9} />
                <div className="delivery-count">98 deliveries</div>
              </div>
              <div className="top-driver">
                <div className="driver-name">David Courier</div>
                <StarRating rating={4.8} />
                <div className="delivery-count">87 deliveries</div>
              </div>
              <div className="top-driver">
                <div className="driver-name">John Deliveryman</div>
                <StarRating rating={4.7} />
                <div className="delivery-count">124 deliveries</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverPerformanceDashboard;