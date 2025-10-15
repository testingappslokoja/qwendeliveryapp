# Traccar Logistics Tracker

A logistics tracking application built on top of the Traccar open-source GPS tracking platform.

## Overview

This application provides a specialized logistics and fleet management interface built on top of the Traccar GPS tracking system. It allows users to track vehicles, assets, and shipments in real-time with logistics-specific features.

## Features

- Real-time vehicle tracking
- Fleet management dashboard
- Route visualization
- Status monitoring (active, inactive, maintenance)
- Speed and location tracking
- Logistics-specific data visualization

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Leaflet (for maps)
- Traccar API integration
- Monorepo structure

## Prerequisites

- Node.js 18+
- Traccar server (version 6.10.0 or compatible)

## Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables:
   - `NEXT_PUBLIC_TRACCAR_URL`: URL to your Traccar server (e.g., http://localhost:8082)
   - `NEXT_PUBLIC_TRACCAR_USER`: Traccar username
   - `NEXT_PUBLIC_TRACCAR_PASSWORD`: Traccar password
4. Run the development server: `npm run dev`

## Environment Variables

Create a `.env.local` file in the `apps/web` directory with the following:

```
NEXT_PUBLIC_TRACCAR_URL=http://localhost:8082
NEXT_PUBLIC_TRACCAR_USER=your_username
NEXT_PUBLIC_TRACCAR_PASSWORD=your_password
```

## Project Structure

```
traccar-logistics-app/
├── apps/
│   └── web/              # Next.js application
├── packages/
│   └── shared-types/     # Shared TypeScript types
├── docs/                 # Documentation
└── package.json          # Root package configuration
```

## Traccar Integration

This application connects to a Traccar server using its REST API to:
- Retrieve device information
- Get real-time position data
- Access events and alerts
- Manage fleet information

## Development

To run the application in development mode:

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Deployment

For production deployment, run:

```bash
npm run build
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request