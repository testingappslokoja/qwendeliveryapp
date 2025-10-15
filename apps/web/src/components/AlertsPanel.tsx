// src/components/AlertsPanel.tsx
import { useState, useEffect } from 'react';
import TraccarAPI from '../lib/traccar-api';

interface Alert {
  id: number;
  deviceId: number;
  type: string;
  attributes: Record<string, any>;
  positionId?: number;
  serverTime: string;
  deviceTime: string;
  createTime: string;
  deviceName?: string;
}

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const traccarAPI = new TraccarAPI();
        // Attempt to authenticate
        const loginSuccess = await traccarAPI.login(
          process.env.NEXT_PUBLIC_TRACCAR_USER || 'admin',
          process.env.NEXT_PUBLIC_TRACCAR_PASSWORD || 'admin'
        );
        
        if (!loginSuccess) {
          console.warn('Failed to authenticate with Traccar server');
          return;
        }
        
        // Get recent events (alerts)
        const events = await traccarAPI.getEvents();
        
        // In a real implementation, we might also fetch device names to enrich the data
        // For now, we'll just use the events as alerts
        
        // Sort by creation time (newest first)
        const sortedAlerts = events
          .map((event: any) => ({
            ...event,
            deviceName: `Device ID: ${event.deviceId}` // Placeholder until we fetch device names
          }))
          .sort((a: Alert, b: Alert) => 
            new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
          );
        
        setAlerts(sortedAlerts);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError('Failed to fetch alerts');
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
    
    // Refresh alerts every minute
    const interval = setInterval(fetchAlerts, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Alerts & Events</h2>
        <p>Loading alerts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Alerts & Events</h2>
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Alerts & Events</h2>
      
      {alerts.length === 0 ? (
        <p className="text-gray-500">No recent alerts</p>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`p-3 rounded border-l-4 ${
                alert.type.includes('alarm') ? 'border-red-500 bg-red-50' : 
                alert.type.includes('motion') ? 'border-yellow-500 bg-yellow-50' : 
                'border-blue-500 bg-blue-50'
              }`}
            >
              <div className="flex justify-between">
                <h3 className="font-medium">{alert.type}</h3>
                <span className="text-sm text-gray-500">
                  {new Date(alert.createTime).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm mt-1">{alert.deviceName}</p>
              <p className="text-xs mt-2 text-gray-600">
                {JSON.stringify(alert.attributes)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}