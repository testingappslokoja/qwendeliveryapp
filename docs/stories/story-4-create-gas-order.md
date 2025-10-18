# Story: Create Gas Cylinder Order

## Status
Ready for Review

## Story
As a user, I want to be able to place an order for a gas cylinder refill so that I can receive a delivery at my preferred location and time.

## Acceptance Criteria
- Given I am logged in, when I navigate to the order page, then I should see options to select cylinder size and quantity
- Given I select a cylinder size from 3kg to 50kg, when I select it, then the price should update dynamically based on ₦1,650 per kg
- Given I select the cylinder size, when I choose delivery type, then I should see options for Standard (₦1,500) and Express (₦2,000) delivery
- Given I enter all required order information, when I submit the order, then the order should be created and I should receive a confirmation
- Given I select Standard delivery, when I submit the order, then the delivery fee should be ₦1,500
- Given I select Express delivery, when I submit the order, then the delivery fee should be ₦2,000
- Given I specify quantity, when I add to cart, then the total price should include quantity, size, and delivery fee

## Tasks
- [x] Create gas cylinder selection UI component with size dropdown
- [x] Implement dynamic pricing based on cylinder size
- [x] Create delivery type selection component
- [x] Create order summary and checkout UI
- [x] Create backend API endpoint for placing orders
- [x] Implement order validation logic
- [x] Create database schema for orders
- [x] Implement payment processing integration (simulated)

## Subtasks
- [x] Design cylinder size selection dropdown
- [x] Implement dynamic image display for selected cylinder size
- [x] Calculate price based on ₦1,650 per kg
- [x] Add delivery type options (Standard/Express)
- [x] Calculate total order cost
- [x] Create API endpoint /api/orders/create
- [x] Validate order data before processing
- [x] Store order in database
- [x] Generate order confirmation number
- [x] Create cart functionality

## Dev Notes
- Cylinder sizes range from 3kg minimum to 50kg maximum
- Price calculation: ₦1,650 per kg x cylinder size
- Standard delivery fee: ₦1,500
- Express delivery fee: ₦2,000
- Order should include user ID, cylinder size, quantity, delivery type, total cost
- Consider integration with Traccar for delivery tracking

## Testing
- Test order creation with various cylinder sizes
- Test price calculation accuracy
- Test delivery fee calculation
- Test order validation
- Test order creation with different quantities
- Test database storage of orders
- Test order confirmation generation

## Dev Agent Record
- Agent Model Used: Qwen Code with BMAD Orchestrator
- Debug Log References: N/A
- Completion Notes: Successfully implemented gas cylinder order functionality with frontend form and backend API endpoints
- File List:
  - src/frontend/GasCylinderOrderForm.js
  - src/backend/controllers/orderController.js
  - src/backend/routes/orderRoutes.js
  - src/backend/server.js (updated)
- Change Log: Added order management system with gas cylinder ordering

## QA Results