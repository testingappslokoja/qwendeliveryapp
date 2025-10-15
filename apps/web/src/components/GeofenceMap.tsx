// src/components/GeofenceMap.tsx
'use client';

import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import type { Geofence } from '@repo/shared-types';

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
const Circle = dynamic(
  () => import('react-leaflet').then((mod) => mod.Circle),
  { ssr: false }
);
const Polygon = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polygon),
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
const MapClickHandler = dynamic(
  () => import('./MapClickHandler'),
  { ssr: false }
);

interface GeofenceMapProps {
  geofences: Geofence[];
  center: [number, number];
  tempPoints?: L.LatLng[];
  drawingMode?: 'circle' | 'polygon' | null;
  newGeofence?: Partial<Geofence> | null;
  radius?: number;
  handleMapClick: (latlng: L.LatLng) => void;
  deleteGeofence: (id: number) => void;
}

export default function GeofenceMap({ 
  geofences, 
  center, 
  tempPoints = [], 
  drawingMode = null, 
  newGeofence = null, 
  radius = 500, 
  handleMapClick, 
  deleteGeofence 
}: GeofenceMapProps) {
  return (
    <MapContainer 
      center={center} 
      zoom={13} 
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      {/* Existing geofences */}
      {geofences.map(geofence => {
        // Simplified parsing of area string for demo purposes
        if (geofence.area.startsWith('CIRCLE')) {
          // Parse CIRCLE(lat, lng, radius)
          const match = geofence.area.match(/CIRCLE\(([\d.-]+),\s*([\d.-]+),\s*(\d+)\)/);
          if (match) {
            const lat = parseFloat(match[1]);
            const lng = parseFloat(match[2]);
            const geofenceRadius = parseInt(match[3]);
            
            return (
              <Circle
                key={geofence.id}
                center={[lat, lng]}
                radius={geofenceRadius}
                pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.2 }}
              >
                <Popup>
                  <div>
                    <strong>{geofence.name}</strong><br />
                    {geofence.description}<br />
                    <button 
                      className="text-red-500 mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGeofence(geofence.id);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </Popup>
              </Circle>
            );
          }
        } else if (geofence.area.startsWith('POLYGON')) {
          // Parse POLYGON for demo
          // This is a simplified representation
          const coordinates = geofence.area
            .replace('POLYGON((', '')
            .replace('))', '')
            .split(', ')
            .map(coord => {
              const [lat, lng] = coord.split(', ').map(parseFloat);
              return [lat, lng] as [number, number];
            });
          
          return (
            <Polygon
              key={geofence.id}
              positions={coordinates}
              pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.2 }}
            >
              <Popup>
                <div>
                  <strong>{geofence.name}</strong><br />
                  {geofence.description}<br />
                  <button 
                    className="text-red-500 mt-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteGeofence(geofence.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </Popup>
            </Polygon>
          );
        }
        return null;
      })}
      
      {/* Temporary polygon being drawn */}
      {drawingMode === 'polygon' && tempPoints.length > 0 && (
        <Polygon
          positions={tempPoints}
          pathOptions={{ color: 'green', fillColor: 'green', fillOpacity: 0.2 }}
        />
      )}
      
      {/* Temporary circle being drawn */}
      {drawingMode === 'circle' && newGeofence && (
        <Circle
          center={center}
          radius={radius}
          pathOptions={{ color: 'green', fillColor: 'green', fillOpacity: 0.2 }}
        />
      )}
      
      <MapClickHandler onMapClick={handleMapClick} />
    </MapContainer>
  );
}