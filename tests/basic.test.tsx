// tests/basic.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import LogisticsTrackerPage from '../src/app/page';

// Mock the leaflet components since they can cause issues in test environment
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TileLayer: () => <div>TileLayer</div>,
  Marker: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Popup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

// Mock the API modules
jest.mock('../src/lib/traccar-api', () => {
  return jest.fn().mockImplementation(() => ({
    login: jest.fn().mockResolvedValue(true),
    getDevices: jest.fn().mockResolvedValue([]),
    getPositions: jest.fn().mockResolvedValue([]),
    getEvents: jest.fn().mockResolvedValue([]),
  }));
});

jest.mock('../src/lib/logistics-service', () => {
  return jest.fn().mockImplementation(() => ({
    getLogisticsData: jest.fn().mockResolvedValue([]),
  }));
});

describe('Logistics Tracker App', () => {
  it('renders the main page without crashing', () => {
    render(<LogisticsTrackerPage />);
    
    // Check if the main heading is present
    expect(screen.getByText('Traccar Logistics Tracker')).toBeInTheDocument();
  });

  it('displays the view mode toggle buttons', () => {
    render(<LogisticsTrackerPage />);
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Map View')).toBeInTheDocument();
  });
});