# Qwendelivery - Gas Cylinder Delivery Tracking System

## Overview

Qwendelivery is a comprehensive gas cylinder delivery tracking application built using the BMAD (Business Model Architecture Development) method. The application allows users to order cooking gas cylinder refills and track their delivery in real-time using Traccar open source GPS tracking technology.

## Features

### Core Functionality
- **User Authentication**: Registration, login, and password reset
- **Gas Cylinder Ordering**: Select from 3kg to 50kg cylinders with dynamic pricing (₦1,650 per kg)
- **Delivery Options**: Standard (₦1,500) and Express (₦2,000) delivery
- **Multi-step Checkout**: Complete checkout flow with address and payment management
- **Real-time Tracking**: Live GPS tracking of delivery drivers using Traccar technology
- **Order Management**: View order history and status updates
- **Address Management**: Save and manage multiple delivery addresses
- **Payment Management**: Secure payment method storage and billing history
- **Notifications**: Push notifications and in-app alerts
- **Delivery Scheduling**: Schedule deliveries for specific dates and times
- **Refill Reminders**: Automated reminders based on usage patterns
- **Feedback System**: Rating and review functionality for deliveries
- **Customer Support**: Help center with knowledge base and ticketing system
- **Driver Dashboard**: Performance metrics and assignment management for drivers

### Technical Features
- **Frontend**: React-based responsive UI with modern styling
- **Backend**: Node.js/Express REST API with file-based database
- **Real-time Tracking**: Integration with Traccar open source GPS tracking
- **Push Notifications**: Service worker implementation for browser notifications
- **Responsive Design**: Works on desktop and mobile devices
- **Secure Authentication**: Session-based authentication with password hashing

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript with React components
- **Backend**: Node.js with Express.js framework
- **Database**: File-based JSON storage (easily replaceable with MongoDB, PostgreSQL, etc.)
- **Real-time Tracking**: Traccar open source GPS tracking technology
- **Mapping**: Leaflet.js for map visualization
- **Notifications**: Web Push API with service workers
- **Authentication**: Session-based with secure password handling

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/qwendelivery.git
   cd qwendelivery
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to `http://localhost:3004`

### Development

The application is organized into the following structure:

```
qwendelivery/
├── db/                 # File-based database storage
├── docs/               # Project documentation
│   ├── stories/        # User stories (BMAD format)
│   └── ...
├── public/             # Static frontend files
├── src/
│   ├── backend/        # Backend API implementation
│   │   ├── controllers/ # Route controllers
│   │   ├── routes/     # API route definitions
│   │   └── server.js   # Main server entry point
│   └── frontend/        # Frontend components
├── .gitignore          # Git ignore file
├── package.json        # Project dependencies and scripts
└── README.md           # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Orders
- `POST /api/orders/create` - Create new order
- `GET /api/orders/user/:userId` - Get user orders

### Addresses
- `GET /api/addresses/user/:userId` - Get user addresses
- `POST /api/addresses/user/:userId` - Create new address

### Payments
- `GET /api/payments/user/:userId` - Get user payment methods
- `POST /api/payments/user/:userId` - Create new payment method

### Notifications
- `GET /api/notifications/user/:userId` - Get user notifications

### Tracking
- Integration with Traccar API for real-time location tracking

## Development Workflow

This project follows the BMAD (Business Model Architecture Development) method:

1. **Stories**: User stories are defined in `docs/stories/` following the BMAD format
2. **Implementation**: Features are implemented with frontend components and backend APIs
3. **Documentation**: All work is documented following BMAD standards
4. **Review**: Code is reviewed for quality and completeness

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built using the BMAD Method for AI-driven agile development
- Real-time tracking powered by Traccar open source GPS tracking technology
- UI components built with modern web standards
- Icons from open source libraries

## Project Links

- [Traccar GitHub Repository](https://github.com/traccar/traccar)
- [BMAD Method Documentation](https://github.com/bmadcode/bmad-method)