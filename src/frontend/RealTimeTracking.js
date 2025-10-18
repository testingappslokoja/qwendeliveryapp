import React, { useState, useEffect, useRef } from 'react';
import TraccarClient from './TraccarClient';

// Separate component for the map that handles dynamic imports
const TrackingMap = ({ currentPosition, orderStatus }) => {
  const mapRef = useRef(null);
  const [MapComponent, setMapComponent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadMap = async () => {
      try {
        // Dynamically import Leaflet and React Leaflet components
        const [{ MapContainer, TileLayer, Marker, Popup }] = await Promise.all([
          import('react-leaflet'),
          import('leaflet/dist/leaflet.css') // Import CSS
        ]);
        
        // Fix for default marker icons in webpack environment
        delete window.L.Icon.Default.prototype._getIconUrl;
        window.L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        // Create the map component
        const MapComponentContent = () => (
          <MapContainer
            center={currentPosition ? [currentPosition.latitude, currentPosition.longitude] : [6.5244, 3.3792]} // Default to Lagos, Nigeria
            zoom={13}
            style={{ height: '400px', width: '100%' }}
            ref={mapRef}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {currentPosition && (
              <Marker position={[currentPosition.latitude, currentPosition.longitude]}>
                <Popup>
                  <div>
                    <strong>Driver Location</strong><br />
                    Lat: {currentPosition.latitude.toFixed(6)}<br />
                    Lng: {currentPosition.longitude.toFixed(6)}<br />
                    Time: {new Date(currentPosition.fixTime).toLocaleString()}<br />
                    Status: {orderStatus.replace('_', ' ')}
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        );

        setMapComponent(() => MapComponentContent);
      } catch (err) {
        console.error('Error loading map:', err);
        setError('Failed to load map. Please try again later.');
      }
    };

    if (typeof window !== 'undefined') {
      loadMap();
    }
  }, [currentPosition, orderStatus]);

  if (error) {
    return <div className="map-error">{error}</div>;
  }

  if (MapComponent) {
    return <MapComponent />;
  }

  return <div className="map-loading">Loading map...</div>;
};

const RealTimeTracking = ({ orderId }) => {
  const [devicePositions, setDevicePositions] = useState([]);
  const [orderStatus, setOrderStatus] = useState('pending'); // Default status
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const traccarClient = useRef(null);

  // In a real application, these would come from your order and device mapping system
  const driverDeviceId = 'driver-device-1'; // Placeholder for the actual device ID linked to the order

  // Initialize Traccar client
  useEffect(() => {
    traccarClient.current = new TraccarClient();
  }, []);

  // Fetch initial order status and tracking information
  useEffect(() => {
    const fetchOrderTrackingInfo = async () => {
      try {
        setLoading(true);
        
        // In a real app, fetch order status from your backend
        // This is a placeholder with mock data
        const mockOrderStatus = 'in_transit'; // Could be 'pending', 'confirmed', 'in_transit', 'delivered'
        setOrderStatus(mockOrderStatus);
        
        // Fetch device positions from Traccar
        if (traccarClient.current && driverDeviceId) {
          const positions = await traccarClient.current.getDevicePositions(driverDeviceId);
          setDevicePositions(positions);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderTrackingInfo();
    }
  }, [orderId]);

  // Set up real-time tracking updates
  useEffect(() => {
    if (!orderId || !traccarClient.current) return;

    let intervalId;

    const updateTracking = async () => {
      try {
        // Fetch live positions for the specific device associated with this order
        if (driverDeviceId) {
          const positions = await traccarClient.current.getDevicePositions(driverDeviceId);
          setDevicePositions(positions);
        }
      } catch (err) {
        console.error('Error updating tracking:', err);
        setError(err.message);
      }
    };

    // Update positions every 30 seconds (in a real app, you might use WebSocket or Traccar's event system)
    intervalId = setInterval(updateTracking, 30000);

    // Clean up interval on unmount
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [orderId, driverDeviceId]);

  // Get the most recent position
  const getCurrentPosition = () => {
    if (devicePositions.length > 0) {
      // Return the most recent position (last in the array)
      return devicePositions[devicePositions.length - 1];
    }
    return null;
  };

  const currentPosition = getCurrentPosition();

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Order Placed - Awaiting Confirmation';
      case 'confirmed':
        return 'Order Confirmed - Driver on the way to pick up';
      case 'in_transit':
        return 'Cylinder on the way back - Delivery in progress';
      case 'delivered':
        return 'Delivered! Thank you for using our service';
      default:
        return status.replace('_', ' ').toUpperCase();
    }
  };

  if (loading) {
    return <div className="real-time-tracking">Loading tracking information...</div>;
  }

  if (error) {
    return <div className="real-time-tracking">Error loading tracking: {error}</div>;
  }

  return (
    <div className="real-time-tracking">
      <h2>Track Your Delivery</h2>
      
      <div className="tracking-info">
        <div className="order-id">Order ID: {orderId}</div>
        <div className="status-container">
          <div className="status-label">Current Status:</div>
          <div className="status-value">{getStatusText(orderStatus)}</div>
        </div>
      </div>

      <div className="tracking-map">
        {currentPosition ? (
          <div className="map-content">
            <TrackingMap currentPosition={currentPosition} orderStatus={orderStatus} />
            <div className="driver-info">
              <h3>Driver Information</h3>
              <p>Driver: Gas Delivery Service</p>
              <p>Vehicle: Delivery Van #001</p>
              <p>Estimated Arrival: 15-20 minutes</p>
              <div className="current-location">
                <p><strong>Current Location:</strong></p>
                <p>Lat: {currentPosition.latitude.toFixed(6)}</p>
                <p>Lng: {currentPosition.longitude.toFixed(6)}</p>
                <p>Time: {new Date(currentPosition.fixTime).toLocaleString()}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="no-tracking-data">
            <p>Tracking information is not yet available for this order.</p>
            <p>Our driver will be assigned soon. Please check back later.</p>
          </div>
        )}
      </div>

      <div className="tracking-instructions">
        <h3>Tracking Information</h3>
        <p>
          You can track your gas cylinder delivery in real-time. The map shows the current location 
          of your delivery driver. The status will update as your order progresses through the 
          delivery process.
        </p>
      </div>
    </div>
  );
};

export default RealTimeTracking;