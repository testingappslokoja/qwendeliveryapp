// src/lib/traccar-api.ts
// Utility functions to interact with Traccar server API

const TRACCAR_BASE_URL = process.env.NEXT_PUBLIC_TRACCAR_URL || 'http://localhost:8082';

interface TraccarCredentials {
  username: string;
  password: string;
}

class TraccarAPI {
  private baseUrl: string;
  private credentials?: TraccarCredentials;
  private token?: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || TRACCAR_BASE_URL;
  }

  async login(username: string, password: string): Promise<boolean> {
    console.log(`Attempting to login to: ${this.baseUrl}/api/session with user: ${username}`);
    try {
      // Traccar API session endpoint expects URL-encoded form data
      const response = await fetch(`${this.baseUrl}/api/session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `email=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
      });

      console.log(`Login response status: ${response.status}`);
      if (response.ok) {
        const data = await response.json();
        console.log('Login response data:', data);
        
        // Traccar returns session information after successful login
        // The authentication for subsequent API calls can be done using basic auth or session ID
        this.token = data['.token'] || data.token || data.id;
        console.log('Set token to:', this.token);
        
        this.credentials = { username, password };
        return true;
      } else {
        console.warn(`Login failed with status: ${response.status}`);
        const errorText = await response.text();
        console.warn(`Response: ${errorText}`);
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }

  async getDevices(): Promise<any[]> {
    console.log('getDevices called, current token:', this.token);
    if (!this.token) {
      console.log('No token, attempting to log in...');
      const username = this.credentials?.username || process.env.NEXT_PUBLIC_TRACCAR_USER || 'admin';
      const password = this.credentials?.password || process.env.NEXT_PUBLIC_TRACCAR_PASSWORD || 'admin';
      console.log('Using credentials:', username, 'and a password');
      const loginSuccess = await this.login(username, password);
      if (!loginSuccess) {
        throw new Error('Not authenticated. Call login() first.');
      }
    }

    try {
      // For Traccar API, basic authentication is typically used
      const response = await fetch(`${this.baseUrl}/api/devices`, {
        headers: {
          'Authorization': `Basic ${btoa(`${this.credentials?.username}:${this.credentials?.password}`)}`,
        },
      });

      console.log('getDevices response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('getDevices response data:', data);
        return data;
      } else {
        throw new Error(`Failed to fetch devices: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
      throw error;
    }
  }

  async getPositions(): Promise<any[]> {
    console.log('getPositions called');
    if (!this.token) {
      const username = this.credentials?.username || process.env.NEXT_PUBLIC_TRACCAR_USER || 'admin';
      const password = this.credentials?.password || process.env.NEXT_PUBLIC_TRACCAR_PASSWORD || 'admin';
      const loginSuccess = await this.login(username, password);
      if (!loginSuccess) {
        throw new Error('Not authenticated. Call login() first.');
      }
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/positions`, {
        headers: {
          'Authorization': `Basic ${btoa(`${this.credentials?.username}:${this.credentials?.password}`)}`,
        },
      });

      console.log('getPositions response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('getPositions response data:', data);
        return data;
      } else {
        throw new Error(`Failed to fetch positions: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching positions:', error);
      throw error;
    }
  }

  async getDevicePositions(deviceId: number): Promise<any[]> {
    console.log('getDevicePositions called for device:', deviceId);
    if (!this.token) {
      const username = this.credentials?.username || process.env.NEXT_PUBLIC_TRACCAR_USER || 'admin';
      const password = this.credentials?.password || process.env.NEXT_PUBLIC_TRACCAR_PASSWORD || 'admin';
      const loginSuccess = await this.login(username, password);
      if (!loginSuccess) {
        throw new Error('Not authenticated. Call login() first.');
      }
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/positions?deviceId=${deviceId}`, {
        headers: {
          'Authorization': `Basic ${btoa(`${this.credentials?.username}:${this.credentials?.password}`)}`,
        },
      });

      console.log('getDevicePositions response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('getDevicePositions response data:', data);
        return data;
      } else {
        throw new Error(`Failed to fetch device positions: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching device positions:', error);
      throw error;
    }
  }

  async getEvents(): Promise<any[]> {
    console.log('getEvents called');
    if (!this.token) {
      const username = this.credentials?.username || process.env.NEXT_PUBLIC_TRACCAR_USER || 'admin';
      const password = this.credentials?.password || process.env.NEXT_PUBLIC_TRACCAR_PASSWORD || 'admin';
      const loginSuccess = await this.login(username, password);
      if (!loginSuccess) {
        throw new Error('Not authenticated. Call login() first.');
      }
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/events`, {
        headers: {
          'Authorization': `Basic ${btoa(`${this.credentials?.username}:${this.credentials?.password}`)}`,
        },
      });

      console.log('getEvents response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('getEvents response data:', data);
        return data;
      } else {
        throw new Error(`Failed to fetch events: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  }
}

export default TraccarAPI;