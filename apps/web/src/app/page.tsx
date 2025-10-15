// src/app/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import type { LogisticsData } from '@repo/shared-types';
import 'leaflet/dist/leaflet.css';
import TraccarAPI from '../lib/traccar-api';
import LogisticsService from '../lib/logistics-service';
import LogisticsDashboard from '../components/LogisticsDashboard';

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

// Dynamically import map components with SSR disabled to avoid "window is not defined" error
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false, loading: () => <div className="h-full w-full flex items-center justify-center bg-gray-200">Loading map...</div> }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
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

// This is the main page of the logistics tracking application
export default function LogisticsTrackerPage(): JSX.Element {
  const [logisticsData, setLogisticsData] = useState<LogisticsData[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'dashboard'>('dashboard'); // Added view mode

  const loadLogisticsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Initialize the Traccar API client
      const traccarAPI = new TraccarAPI();
      
      // Attempt to authenticate - in a real app, this would come from user login
      // For now, we'll assume the server allows unauthenticated access or we have credentials
      const loginSuccess = await traccarAPI.login(
        process.env.NEXT_PUBLIC_TRACCAR_USER || 'admin',
        process.env.NEXT_PUBLIC_TRACCAR_PASSWORD || 'admin'
      );
      
      if (!loginSuccess) {
        console.warn('Failed to authenticate with Traccar server');
        // For demo purposes, we'll continue with mock data if auth fails
      }
      
      const logisticsService = new LogisticsService(traccarAPI);
      const data = await logisticsService.getLogisticsData();
      setLogisticsData(data);
    } catch (err) {
      console.error('Error loading logistics data:', err);
      setError('Failed to load logistics data. Using demo data.');
      
      // Fallback to mock data
      const mockData: LogisticsData[] = [
        {
          deviceId: 1,
          deviceName: 'Truck #001',
          status: 'active',
          lastCommunication: new Date(),
          currentLocation: {
            id: 1,
            deviceId: 1,
            altitude: 120,
            course: 45,
            latitude: 51.505,
            longitude: -0.09,
            speed: 45,
            valid: true,
            timestamp: new Date().toISOString(),
            attributes: {}
          }
        },
        {
          deviceId: 2,
          deviceName: 'Truck #002',
          status: 'active',
          lastCommunication: new Date(),
          currentLocation: {
            id: 2,
            deviceId: 2,
            altitude: 110,
            course: 90,
            latitude: 51.51,
            longitude: -0.1,
            speed: 35,
            valid: true,
            timestamp: new Date().toISOString(),
            attributes: {}
          }
        },
        {
          deviceId: 3,
          deviceName: 'Delivery Van #003',
          status: 'inactive',
          lastCommunication: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          currentLocation: {
            id: 3,
            deviceId: 3,
            altitude: 100,
            course: 0,
            latitude: 51.49,
            longitude: -0.12,
            speed: 0,
            valid: true,
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            attributes: {}
          }
        }
      ];
      setLogisticsData(mockData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogisticsData();
    
    // Set up periodic refresh (every 30 seconds)
    const interval = setInterval(loadLogisticsData, 30000);
    return () => clearInterval(interval);
  }, [loadLogisticsData]);

  // Get selected device data for map view
  const selectedDeviceData = logisticsData.find(d => d.deviceId === selectedDevice);

  return (
    <div className="flex flex-col h-screen">
      <header className="bg-blue-600 text-white p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Traccar Logistics Tracker</h1>
          
          {/* View mode toggle */}
          <div className="flex space-x-2">
            <button
              className={`px-4 py-2 rounded ${
                viewMode === 'dashboard' 
                  ? 'bg-white text-blue-600' 
                  : 'bg-blue-700 text-white'
              }`}
              onClick={() => setViewMode('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={`px-4 py-2 rounded ${
                viewMode === 'map' 
                  ? 'bg-white text-blue-600' 
                  : 'bg-blue-700 text-white'
              }`}
              onClick={() => setViewMode('map')}
            >
              Map View
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4">
          <p>{error}</p>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {viewMode === 'dashboard' ? (
          // Dashboard view
          <LogisticsDashboard logisticsData={logisticsData} />
        ) : (
          // Map view
          <>
            {/* Sidebar for device list */}
            <div className="w-64 bg-gray-100 p-4 overflow-y-auto">
              <h2 className="text-lg font-semibold mb-4">Active Devices</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <ul>
                  {logisticsData.map((device) => (
                    <li 
                      key={device.deviceId} 
                      className={`p-2 mb-2 rounded cursor-pointer ${
                        selectedDevice === device.deviceId 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-white hover:bg-gray-200'
                      }`}
                      onClick={() => setSelectedDevice(device.deviceId)}
                    >
                      <div className="font-medium">{device.deviceName}</div>
                      <div className="text-sm">
                        Status: <span className={
                          device.status === 'active' 
                            ? 'text-green-600' 
                            : device.status === 'inactive' 
                              ? 'text-yellow-600' 
                              : 'text-red-600'
                        }>
                          {device.status}
                        </span>
                      </div>
                      <div className="text-xs">
                        Speed: {device.currentLocation.speed} km/h
                      </div>
                      <div className="text-xs">
                        Last Update: {new Date(device.lastCommunication).toLocaleTimeString()}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Main map area */}
            <div className="flex-1">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <p>Loading map...</p>
                </div>
              ) : (
                <MapContainer 
                  center={selectedDeviceData ? 
                    [selectedDeviceData.currentLocation.latitude, selectedDeviceData.currentLocation.longitude] 
                    : [51.505, -0.09]} 
                  zoom={13} 
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  
                  {/* Render all devices on the map */}
                  {logisticsData.map((device) => (
                    <Marker
                      key={device.deviceId}
                      position={[
                        device.currentLocation.latitude, 
                        device.currentLocation.longitude
                      ]}
                    >
                      <Popup>
                        <div>
                          <strong>{device.deviceName}</strong><br />
                          Status: {device.status}<br />
                          Speed: {device.currentLocation.speed} km/h<br />
                          Last Update: {new Date(device.lastCommunication).toLocaleString()}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              )}
            </div>
          </>
        )}
      </div>
      
      <footer className="bg-gray-800 text-white p-2 text-center text-sm">
        Traccar Logistics Tracker • Real-time fleet management
      </footer>
    </div>
  );
}