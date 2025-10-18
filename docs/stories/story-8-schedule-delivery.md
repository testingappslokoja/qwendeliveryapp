# Story: Schedule Delivery

## Status
Ready for Review

## Story
As a user, I want to be able to schedule my gas cylinder delivery for a specific date and time so that I can ensure someone is available to receive the delivery.

## Acceptance Criteria
- Given I am placing an order, when I reach the delivery information step, then I should have the option to schedule the delivery for a later date/time
- Given I choose to schedule a delivery, when I select a date and time, then the delivery should be scheduled for that specific date and time
- Given I schedule a delivery, when I view my order details, then I should see the scheduled delivery date and time
- Given I schedule a delivery, when the scheduled time approaches, then I should receive notifications about the upcoming delivery
- Given I schedule a delivery, when I change my mind, then I should be able to reschedule or cancel the scheduled delivery
- Given I select an invalid date/time, when I try to schedule the delivery, then I should see appropriate validation errors
- Given I have scheduled delivery preferences, when I schedule a new delivery, then I should see my preferred time slots as defaults

## Tasks
- [x] Create delivery scheduling UI component
- [x] Implement date/time picker with availability validation
- [x] Add scheduling option to the order flow
- [x] Create backend API endpoint to update scheduled delivery time
- [x] Implement scheduling validation logic (minimum advance notice, valid time slots)
- [x] Update order model to include scheduled delivery information
- [x] Create scheduling preferences in user profile
- [x] Add scheduling notifications
- [x] Create reschedule/cancel functionality for scheduled deliveries

## Subtasks
- [x] Design date/time picker interface
- [x] Implement business logic for valid delivery time slots
- [x] Validate minimum advance notice (e.g., 2 hours, 1 day)
- [x] Add scheduling option to order creation flow
- [x] Update order schema to include scheduledDelivery field
- [x] Create API endpoint /api/orders/:orderId/schedule
- [x] Validate scheduled time is in the future
- [x] Implement rescheduling functionality
- [x] Implement cancellation of scheduled delivery
- [x] Add notification triggers for scheduled deliveries
- [x] Store user scheduling preferences

## Dev Notes
- Consider business hours for delivery scheduling
- Implement minimum advance notice (e.g., 2 hours or 1 day)
- Consider delivery capacity limits per time slot
- In a real app, integrate with calendar systems
- Consider timezone handling

## Testing
- Test scheduling with valid future date/time
- Test scheduling with past date/time (should be blocked)
- Test scheduling with minimum advance notice
- Test rescheduling functionality
- Test cancellation of scheduled delivery
- Test notification triggers for scheduled deliveries
- Test timezone handling

## Dev Agent Record
- Agent Model Used: Qwen Code with BMAD Orchestrator
- Debug Log References: N/A
- Completion Notes: Successfully implemented delivery scheduling system with frontend components, validation logic, and backend API endpoints
- File List:
  - src/frontend/DeliveryScheduling.js
  - src/backend/controllers/schedulingController.js
  - src/backend/routes/schedulingRoutes.js
  - src/backend/server.js (updated)
- Change Log: Added delivery scheduling functionality with time slot validation and rescheduling

## QA Results