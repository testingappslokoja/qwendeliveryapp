// Traccar API Client
class TraccarClient {
  constructor(baseUrl, username, password) {
    this.baseUrl = baseUrl || process.env.REACT_APP_TRACCAR_URL || 'http://localhost:8082';
    this.username = username || process.env.REACT_APP_TRACCAR_USERNAME || 'admin';
    this.password = password || process.env.REACT_APP_TRACCAR_PASSWORD || 'admin';
    this.token = null;
  }

  // Authenticate with Traccar server
  async authenticate() {
    try {
      const response = await fetch(`${this.baseUrl}/api/session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `email=${encodeURIComponent(this.username)}&password=${encodeURIComponent(this.password)}`,
      });

      if (!response.ok) {
        throw new Error(`Authentication failed: ${response.statusText}`);
      }

      this.token = await response.text(); // Traccar returns token as plain text
      return this.token;
    } catch (error) {
      console.error('Traccar authentication error:', error);
      throw error;
    }
  }

  // Get all devices from Traccar
  async getDevices() {
    if (!this.token) {
      await this.authenticate();
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/devices`, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Basic ${btoa(`${this.username}:${this.password}`)}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch devices: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching devices:', error);
      throw error;
    }
  }

  // Get positions for a specific device
  async getDevicePositions(deviceId, from, to) {
    if (!this.token) {
      await this.authenticate();
    }

    // Default to last 24 hours if no time range specified
    const now = new Date();
    const defaultFrom = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 24 hours ago
    from = from || defaultFrom.toISOString().replace('Z', '');
    to = to || now.toISOString().replace('Z', '');

    try {
      const response = await fetch(
        `${this.baseUrl}/api/positions?deviceId=${deviceId}&from=${from}&to=${to}`,
        {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Basic ${btoa(`${this.username}:${this.password}`)}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch positions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching device positions:', error);
      throw error;
    }
  }

  // Get live positions for all devices
  async getLivePositions() {
    if (!this.token) {
      await this.authenticate();
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/positions`, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Basic ${btoa(`${this.username}:${this.password}`)}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch live positions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching live positions:', error);
      throw error;
    }
  }
}

export default TraccarClient;