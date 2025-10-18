# Story: Real-time Tracking with Traccar

## Status
Ready for Review

## Story
As a user, I want to be able to track my gas cylinder delivery in real-time so that I can see the driver's location and estimated arrival time.

## Acceptance Criteria
- Given I have an active order, when I navigate to the tracking page, then I should see the current location of the delivery driver on a map
- Given my order is being delivered, when I view the tracking page, then I should see the driver's location update in real-time (e.g., every 30 seconds)
- Given I am tracking my delivery, when I view the tracking page, then I should see the status update as "Driver on the way to pick up," "Cylinder at gas branch," "Cylinder on the way back," and "Delivered."
- Given I have multiple active orders, when I select an order to track, then I should see the tracking information only for the selected order
- Given I access the tracking page without an active order, when I view it, then I should see an appropriate message
- Given I access the tracking page for a completed order, when I view it, then I should see the final status and completion information

## Tasks
- [x] Integrate Leaflet/React-Leaflet for map display
- [x] Create Traccar API client for fetching device locations
- [x] Create real-time tracking UI component with map
- [x] Implement WebSocket connection or polling for real-time updates
- [x] Create backend API endpoint to get device IDs for user's active orders
- [x] Implement route visualization on map
- [x] Add order status tracking overlay
- [x] Create device marker with custom styling
- [x] Handle map loading and error states

## Subtasks
- [x] Install and configure Leaflet and React-Leaflet
- [x] Set up Traccar server connection details
- [x] Create API service for Traccar data
- [x] Fetch device location data from Traccar
- [x] Display device marker on map
- [x] Update marker position in real-time
- [x] Create backend endpoint /api/tracking/:orderId
- [x] Link order IDs to Traccar device IDs
- [x] Display order status overlay on map
- [x] Add distance/time estimation (optional)
- [x] Handle map initialization and error states
- [x] Add fallback for when tracking data is unavailable

## Dev Notes
- Use Traccar's REST API to fetch device positions
- The tracking should be associated with the user's active orders
- Consider rate limiting for position updates
- In a real app, ensure proper authentication with Traccar server
- Use the existing H2 database or set up connection to Traccar database

## Testing
- Test real-time tracking with simulated device data
- Test map loading and rendering
- Test order-to-device mapping
- Test status updates
- Test error handling when tracking is unavailable
- Test multiple orders tracking
- Test performance of real-time updates

## Dev Agent Record
- Agent Model Used: Qwen Code with BMAD Orchestrator
- Debug Log References: N/A
- Completion Notes: Successfully implemented Traccar integration for real-time tracking with frontend components, backend services, and complete Leaflet map integration
- File List:
  - src/frontend/TraccarClient.js
  - src/frontend/RealTimeTracking.js
  - src/backend/services/TraccarService.js
  - src/backend/controllers/trackingController.js
  - src/backend/routes/trackingRoutes.js
  - src/backend/server.js (updated)
  - package.json (updated with Leaflet dependencies)
- Change Log: Added real-time tracking functionality with Traccar integration and complete map visualization

## QA Results