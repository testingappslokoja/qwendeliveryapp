// src/lib/logistics-service.ts
// Service to manage logistics operations using Traccar data

import TraccarAPI from './traccar-api';
import type { LogisticsData } from '@repo/shared-types';

class LogisticsService {
  private traccarAPI: TraccarAPI;

  constructor(traccarAPI: TraccarAPI) {
    this.traccarAPI = traccarAPI;
  }

  async getLogisticsData(): Promise<LogisticsData[]> {
    try {
      // Fetch devices from Traccar
      const devices = await this.traccarAPI.getDevices();
      
      // Fetch positions from Traccar
      const positions = await this.traccarAPI.getPositions();
      
      // Combine the data to create logistics information
      const logisticsData: LogisticsData[] = devices.map(device => {
        // Find the most recent position for this device
        const devicePosition = positions.find(pos => pos.deviceId === device.id);
        
        return {
          deviceId: device.id,
          deviceName: device.name,
          status: device.status.toLowerCase() as 'active' | 'inactive' | 'maintenance',
          lastCommunication: devicePosition ? new Date(devicePosition.fixTime) : new Date(device.lastUpdate),
          currentLocation: devicePosition ? {
            id: devicePosition.id,
            deviceId: devicePosition.deviceId,
            altitude: devicePosition.altitude || 0,
            course: devicePosition.course || 0,
            latitude: devicePosition.latitude,
            longitude: devicePosition.longitude,
            speed: devicePosition.speed || 0,
            valid: devicePosition.valid || false,
            timestamp: devicePosition.fixTime,
            attributes: devicePosition.attributes || {},
          } : {
            id: 0,
            deviceId: device.id,
            altitude: 0,
            course: 0,
            latitude: 0,
            longitude: 0,
            speed: 0,
            valid: false,
            timestamp: new Date().toISOString(),
            attributes: {},
          },
        };
      });

      return logisticsData;
    } catch (error) {
      console.error('Error fetching logistics data:', error);
      throw error;
    }
  }

  async getDeviceRoute(deviceId: number, from: Date, to: Date): Promise<any[]> {
    try {
      // In a real implementation, this would fetch positions for a specific device
      // within the specified time range to show the route
      const positions = await this.traccarAPI.getDevicePositions(deviceId);
      
      // Filter positions based on the time range
      const filteredPositions = positions.filter((pos: any) => {
        const posTime = new Date(pos.fixTime);
        return posTime >= from && posTime <= to;
      });
      
      return filteredPositions;
    } catch (error) {
      console.error('Error fetching device route:', error);
      throw error;
    }
  }

  async getActiveAlerts(): Promise<any[]> {
    try {
      // Fetch events from Traccar which represent alerts/notifications
      const events = await this.traccarAPI.getEvents();
      
      // Filter to only active alerts
      // This would be customized based on your alert requirements
      return events;
    } catch (error) {
      console.error('Error fetching alerts:', error);
      throw error;
    }
  }
}

export default LogisticsService;