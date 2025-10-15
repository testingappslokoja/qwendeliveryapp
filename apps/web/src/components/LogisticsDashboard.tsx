// src/components/LogisticsDashboard.tsx
import { useState } from 'react';
import type { LogisticsData } from '@repo/shared-types';
import DeviceDetails from './DeviceDetails';
import AlertsPanel from './AlertsPanel';
import RouteHistory from './RouteHistory';
import GeofenceManager from './GeofenceManager';

interface LogisticsDashboardProps {
  logisticsData: LogisticsData[];
}

export default function LogisticsDashboard({ logisticsData }: LogisticsDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'alerts' | 'details' | 'routeHistory' | 'geofences'>('dashboard');
  const [selectedDeviceId, setSelectedDeviceId] = useState<number | null>(null);

  const activeDevice = logisticsData.find(device => device.deviceId === selectedDeviceId) || null;

  const activeDevices = logisticsData.filter(d => d.status === 'active').length;
  const inactiveDevices = logisticsData.filter(d => d.status === 'inactive').length;
  const maintenanceDevices = logisticsData.filter(d => d.status === 'maintenance').length;

  return (
    <div className="flex-1 flex flex-col">
      {/* Tab navigation */}
      <div className="flex border-b">
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'dashboard' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'alerts' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('alerts')}
        >
          Alerts
        </button>
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'details' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('details')}
        >
          Device Details
        </button>
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'routeHistory' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('routeHistory')}
        >
          Route History
        </button>
        <button
          className={`py-2 px-4 font-medium ${activeTab === 'geofences' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('geofences')}
        >
          Geofences
        </button>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <div className="p-4">
            <h2 className="text-xl font-bold mb-4">Logistics Dashboard</h2>
            
            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white p-4 rounded shadow">
                <h3 className="text-lg font-semibold text-green-600">Active</h3>
                <p className="text-3xl font-bold">{activeDevices}</p>
              </div>
              <div className="bg-white p-4 rounded shadow">
                <h3 className="text-lg font-semibold text-yellow-600">Inactive</h3>
                <p className="text-3xl font-bold">{inactiveDevices}</p>
              </div>
              <div className="bg-white p-4 rounded shadow">
                <h3 className="text-lg font-semibold text-red-600">Maintenance</h3>
                <p className="text-3xl font-bold">{maintenanceDevices}</p>
              </div>
            </div>

            {/* Device list */}
            <div className="bg-white rounded shadow">
              <h3 className="p-4 text-lg font-semibold border-b">All Devices</h3>
              <div className="divide-y">
                {logisticsData.map((device) => (
                  <div 
                    key={device.deviceId} 
                    className={`p-4 flex justify-between items-center cursor-pointer ${
                      selectedDeviceId === device.deviceId ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedDeviceId(device.deviceId)}
                  >
                    <div>
                      <h4 className="font-medium">{device.deviceName}</h4>
                      <p className="text-sm text-gray-600">
                        Last update: {new Date(device.lastCommunication).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded text-xs ${
                        device.status === 'active' ? 'bg-green-100 text-green-800' : 
                        device.status === 'inactive' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-red-100 text-red-800'
                      }`}>
                        {device.status}
                      </span>
                      <p className="text-sm mt-1">{device.currentLocation.speed} km/h</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'alerts' && <AlertsPanel />}

        {activeTab === 'details' && <DeviceDetails device={activeDevice} />}

        {activeTab === 'routeHistory' && selectedDeviceId ? (
          <RouteHistory 
            deviceId={selectedDeviceId} 
            deviceName={activeDevice?.deviceName || 'Unknown Device'} 
          />
        ) : activeTab === 'routeHistory' && (
          <div className="p-4 text-center text-gray-500">
            Select a device to view route history
          </div>
        )}

        {activeTab === 'geofences' && <GeofenceManager />}
      </div>
    </div>
  );
}