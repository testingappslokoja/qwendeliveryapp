// src/components/GeofenceManager.tsx
'use client';

import { useState, useEffect } from 'react';
import type { Geofence } from '@repo/shared-types';
import GeofenceMap from './GeofenceMap';

// Since L is not available during SSR, we'll use a type definition
declare global {
  interface Window {
    L: any;
  }
}

type LatLng = [number, number];

export default function GeofenceManager() {
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [newGeofence, setNewGeofence] = useState<Partial<Geofence> | null>(null);
  const [drawingMode, setDrawingMode] = useState<'circle' | 'polygon' | null>(null);
  const [tempPoints, setTempPoints] = useState<LatLng[]>([]);
  const [center, setCenter] = useState<LatLng>([51.505, -0.09]);
  const [radius, setRadius] = useState<number>(500); // in meters

  // Load existing geofences (mock data for now)
  useEffect(() => {
    // In a real app, this would fetch from Traccar API
    const mockGeofences: Geofence[] = [
      {
        id: 1,
        name: 'Warehouse Area',
        description: 'Main warehouse perimeter',
        area: 'CIRCLE(51.51, -0.1, 200)' // This is a simplified representation
      },
      {
        id: 2,
        name: 'Delivery Zone A',
        description: 'Primary delivery area',
        area: 'POLYGON((51.50, -0.08, 51.51, -0.08, 51.51, -0.06, 51.50, -0.06))' // Simplified
      }
    ];
    setGeofences(mockGeofences);
  }, []);

  const handleMapClick = (latlng: any) => { // Using any type since L.LatLng is not available during SSR
    if (drawingMode === 'circle') {
      // For circle, set the center
      setNewGeofence({
        name: `New Circle Geofence ${geofences.length + 1}`,
        description: 'Newly created geofence'
      });
      setCenter([latlng.lat, latlng.lng]);
    } else if (drawingMode === 'polygon') {
      // For polygon, add points
      setTempPoints([...tempPoints, [latlng.lat, latlng.lng]]);
    }
  };

  const startDrawing = (type: 'circle' | 'polygon') => {
    setDrawingMode(type);
    setTempPoints([]);
    setNewGeofence(null);
  };

  const finishDrawing = () => {
    if (drawingMode === 'polygon' && tempPoints.length >= 3) {
      // Create polygon geofence
      const newPolygon: Geofence = {
        id: geofences.length + 1,
        name: `New Polygon Geofence ${geofences.length + 1}`,
        description: 'Newly created polygon geofence',
        area: `POLYGON((${tempPoints.map(p => `${p[0]}, ${p[1]}`).join(', ')}))`
      };
      
      setGeofences([...geofences, newPolygon]);
      setTempPoints([]);
    } else if (drawingMode === 'circle' && newGeofence) {
      // Create circle geofence
      const newCircle: Geofence = {
        id: geofences.length + 1,
        name: newGeofence.name || `New Circle Geofence ${geofences.length + 1}`,
        description: newGeofence.description || 'Newly created circle geofence',
        area: `CIRCLE(${center[0]}, ${center[1]}, ${radius})`
      };
      
      setGeofences([...geofences, newCircle]);
    }
    
    setDrawingMode(null);
    setNewGeofence(null);
  };

  const cancelDrawing = () => {
    setDrawingMode(null);
    setNewGeofence(null);
    setTempPoints([]);
  };

  const deleteGeofence = (id: number) => {
    setGeofences(geofences.filter(geofence => geofence.id !== id));
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Geofence Management</h2>
      
      <div className="mb-4">
        <h3 className="font-semibold mb-2">Create New Geofence</h3>
        <div className="flex space-x-2">
          <button
            className={`px-4 py-2 rounded ${
              drawingMode === 'circle' ? 'bg-blue-500 text-white' : 'bg-gray-200'
            }`}
            onClick={() => startDrawing('circle')}
          >
            Circle Geofence
          </button>
          <button
            className={`px-4 py-2 rounded ${
              drawingMode === 'polygon' ? 'bg-blue-500 text-white' : 'bg-gray-200'
            }`}
            onClick={() => startDrawing('polygon')}
          >
            Polygon Geofence
          </button>
          {drawingMode && (
            <>
              <button
                className="px-4 py-2 bg-green-500 text-white rounded"
                onClick={finishDrawing}
              >
                Finish
              </button>
              <button
                className="px-4 py-2 bg-red-500 text-white rounded"
                onClick={cancelDrawing}
              >
                Cancel
              </button>
            </>
          )}
        </div>
        
        {drawingMode === 'circle' && (
          <div className="mt-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Radius (meters)
            </label>
            <input
              type="range"
              min="100"
              max="2000"
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value))}
              className="w-full"
            />
            <span>{radius} meters</span>
          </div>
        )}
      </div>
      
      <div className="h-96 rounded-lg overflow-hidden mb-6">
        <GeofenceMap
          geofences={geofences}
          center={center}
          tempPoints={tempPoints.map(([lat, lng]) => ({ lat, lng }))}
          drawingMode={drawingMode}
          newGeofence={newGeofence}
          radius={radius}
          handleMapClick={handleMapClick}
          deleteGeofence={deleteGeofence}
        />
      </div>
      
      <div>
        <h3 className="font-semibold mb-2">Existing Geofences</h3>
        <ul className="space-y-2">
          {geofences.map(geofence => (
            <li 
              key={geofence.id} 
              className="p-3 bg-white border rounded flex justify-between items-center"
            >
              <div>
                <h4 className="font-medium">{geofence.name}</h4>
                <p className="text-sm text-gray-600">{geofence.description}</p>
                <p className="text-xs text-gray-500">{geofence.area}</p>
              </div>
              <button 
                className="text-red-500"
                onClick={() => deleteGeofence(geofence.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}