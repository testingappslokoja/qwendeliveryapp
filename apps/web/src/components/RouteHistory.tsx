// src/components/RouteHistory.tsx
'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import TraccarAPI from '../lib/traccar-api';
import type { Position } from '@repo/shared-types';

// Fix for default marker icons in Next.js
if (typeof window !== 'undefined') {
  const L = require('leaflet');

  // @ts-ignore
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default,
    iconUrl: require('leaflet/dist/images/marker-icon.png').default,
    shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
  });
}

// Dynamically import map components with SSR disabled
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false, loading: () => <div className="h-full w-full flex items-center justify-center">Loading map...</div> }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

interface RouteHistoryProps {
  deviceId: number;
  deviceName: string;
}

export default function RouteHistory({ deviceId, deviceName }: RouteHistoryProps) {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 24 hours ago
    to: new Date().toISOString().split('T')[0] // today
  });

  useEffect(() => {
    loadRouteHistory();
  }, [deviceId, dateRange]);

  const loadRouteHistory = async () => {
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
      
      // In a real implementation, we would fetch positions for the device
      // within the specified date range
      // For now, we'll generate mock data
      const mockPositions: Position[] = [];
      
      // Generate mock positions for a route
      for (let i = 0; i < 10; i++) {
        mockPositions.push({
          id: i,
          deviceId,
          altitude: 100 + i * 5,
          course: 45 + i * 10,
          latitude: 51.505 + (i * 0.01),
          longitude: -0.09 + (i * 0.015),
          speed: 30 + (i % 5) * 10,
          valid: true,
          timestamp: new Date(Date.now() - (10 - i) * 3600000).toISOString(),
          attributes: {}
        });
      }
      
      setPositions(mockPositions);
    } catch (err) {
      console.error('Error loading route history:', err);
      setError('Failed to load route history');
    } finally {
      setLoading(false);
    }
  };

  const positionsForMap = positions.map(pos => [pos.latitude, pos.longitude]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Route History: {deviceName}</h2>
      
      <div className="mb-4 flex space-x-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
          <input
            type="date"
            value={dateRange.from}
            onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
            className="border rounded p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
          <input
            type="date"
            value={dateRange.to}
            onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
            className="border rounded p-2"
          />
        </div>
        <button 
          onClick={loadRouteHistory}
          className="bg-blue-500 text-white px-4 py-2 rounded self-end"
        >
          Load Route
        </button>
      </div>
      
      {loading ? (
        <p>Loading route history...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : positions.length === 0 ? (
        <p>No route data available for the selected date range.</p>
      ) : (
        <div className="h-96 rounded-lg overflow-hidden">
          <MapContainer 
            center={positions.length > 0 ? 
              [positions[Math.floor(positions.length / 2)].latitude, 
               positions[Math.floor(positions.length / 2)].longitude] 
              : [51.505, -0.09]} 
            zoom={13} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            {/* Draw the route */}
            {positionsForMap.length > 1 && (
              <Polyline 
                positions={positionsForMap} 
                color="blue" 
                weight={4} 
                opacity={0.7} 
              />
            )}
            
            {/* Mark start and end points */}
            {positions.length > 0 && (
              <>
                <Marker position={[positions[0].latitude, positions[0].longitude]}>
                  <Popup>
                    Start: {new Date(positions[0].timestamp).toLocaleString()}
                  </Popup>
                </Marker>
                <Marker position={[
                  positions[positions.length - 1].latitude, 
                  positions[positions.length - 1].longitude
                ]}>
                  <Popup>
                    End: {new Date(positions[positions.length - 1].timestamp).toLocaleString()}
                  </Popup>
                </Marker>
              </>
            )}
          </MapContainer>
        </div>
      )}
      
      {/* Positions table */}
      {positions.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <h3 className="text-lg font-semibold mb-2">Position Details</h3>
          <table className="min-w-full bg-white">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 text-left">Time</th>
                <th className="py-2 px-4 text-left">Latitude</th>
                <th className="py-2 px-4 text-left">Longitude</th>
                <th className="py-2 px-4 text-left">Speed (km/h)</th>
                <th className="py-2 px-4 text-left">Altitude (m)</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((pos, index) => (
                <tr key={pos.id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                  <td className="py-2 px-4">{new Date(pos.timestamp).toLocaleString()}</td>
                  <td className="py-2 px-4">{pos.latitude}</td>
                  <td className="py-2 px-4">{pos.longitude}</td>
                  <td className="py-2 px-4">{pos.speed}</td>
                  <td className="py-2 px-4">{pos.altitude}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}