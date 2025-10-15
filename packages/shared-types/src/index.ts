// Shared types for the Traccar-based logistics tracking application

export interface Device {
  id: number;
  name: string;
  uniqueId: string;
  status: 'online' | 'offline' | 'unknown';
  lastUpdate?: string;
  positionId?: number;
}

export interface Position {
  id: number;
  deviceId: number;
  type?: string;
  attributes: Record<string, any>;
  altitude: number;
  course: number;
  latitude: number;
  longitude: number;
  speed: number;
  valid: boolean;
  address?: string;
  accuracy?: number;
  network?: Record<string, any>;
  timestamp: string;
}

export interface TraccarEvent {
  id: number;
  deviceId: number;
  type: string;
  attributes: Record<string, any>;
  positionId?: number;
  serverTime: string;
  deviceTime: string;
  createTime: string;
}

export interface LogisticsData {
  deviceId: number;
  deviceName: string;
  currentLocation: Position;
  status: 'active' | 'inactive' | 'maintenance';
  lastCommunication: Date;
  route?: Position[];
  estimatedArrival?: Date;
  cargoDetails?: {
    type: string;
    weight: number;
    volume: number;
    temperature?: number;
  };
}

export interface Geofence {
  id: number;
  name: string;
  description?: string;
  area: string; // WKT format
  calendarId?: number;
}