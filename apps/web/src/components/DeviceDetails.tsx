// src/components/DeviceDetails.tsx
'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import type { LogisticsData } from '@repo/shared-types';
import 'leaflet/dist/leaflet.css';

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
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

interface DeviceDetailsProps {
  device: LogisticsData | null;
}

export default function DeviceDetails({ device }: DeviceDetailsProps) {
  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (device) {
      setMapCenter([device.currentLocation.latitude, device.currentLocation.longitude]);
    }
  }, [device]);

  if (!device) {
    return (
      <div className="p-4 text-center text-gray-500">
        Select a device to view details
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">{device.deviceName}</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-3 rounded shadow">
          <h3 className="font-semibold">Status</h3>
          <p className={`font-medium ${
            device.status === 'active' ? 'text-green-600' : 
            device.status === 'inactive' ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {device.status}
          </p>
        </div>
        
        <div className="bg-white p-3 rounded shadow">
          <h3 className="font-semibold">Speed</h3>
          <p className="font-medium">{device.currentLocation.speed} km/h</p>
        </div>
        
        <div className="bg-white p-3 rounded shadow">
          <h3 className="font-semibold">Last Update</h3>
          <p className="font-medium">
            {new Date(device.lastCommunication).toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white p-3 rounded shadow">
          <h3 className="font-semibold">Coordinates</h3>
          <p className="font-medium">
            {device.currentLocation.latitude}, {device.currentLocation.longitude}
          </p>
        </div>
      </div>
      
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Current Location</h3>
        <div className="h-64 rounded-lg overflow-hidden">
          {mapCenter ? (
            <MapContainer 
              center={mapCenter} 
              zoom={15} 
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <Marker
                position={mapCenter}
              >
                <Popup>
                  <div>
                    <strong>{device.deviceName}</strong><br />
                    Status: {device.status}<br />
                    Speed: {device.currentLocation.speed} km/h
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="h-full flex items-center justify-center">
              Loading map...
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-white p-3 rounded shadow">
        <h3 className="font-semibold mb-2">Device Attributes</h3>
        <pre className="text-sm bg-gray-100 p-2 rounded overflow-x-auto">
          {JSON.stringify(device.currentLocation.attributes, null, 2)}
        </pre>
      </div>
    </div>
  );
}