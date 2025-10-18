# Story: Refill Reminders

## Status
Ready for Review

## Story
As a user, I want to be able to set up refill reminders so that I am notified when it's time to order a new gas cylinder based on my usage patterns.

## Acceptance Criteria
- Given I have a gas cylinder, when I set up a refill reminder, then I should be able to specify the frequency (e.g., weekly, bi-weekly, monthly)
- Given I have set up a refill reminder, when the reminder date approaches, then I should receive a notification about refilling
- Given I have usage history, when I set up a refill reminder, then I should see suggested reminder intervals based on my past usage
- Given I receive a refill reminder, when I click on it, then I should be taken to the order page with my preferred address pre-selected
- Given I want to stop receiving reminders, when I disable the reminder system, then I should no longer receive refill notifications
- Given I have multiple gas cylinder sizes, when I set up a reminder, then I should be able to specify which cylinder size to order
- Given my usage changes, when I update my reminder settings, then the new schedule should take effect
- Given I have a scheduled delivery, when I receive a refill reminder, then the system should suggest a date after my scheduled delivery

## Tasks
- [x] Create refill reminder settings UI component
- [x] Implement reminder scheduling logic based on usage history
- [x] Create backend API endpoints for reminder management
- [x] Implement notification system for refill reminders
- [x] Add usage history tracking
- [x] Create suggested reminder intervals based on usage
- [x] Integrate with existing notification system
- [x] Add reminder preferences to user profile
- [x] Implement reminder history and management

## Subtasks
- [x] Design reminder settings interface
- [x] Implement frequency selection (weekly, bi-weekly, monthly)
- [x] Track usage history to calculate average usage
- [x] Create API endpoint /api/reminders/user/:userId
- [x] Create API endpoint /api/reminders/:reminderId
- [x] Schedule reminder notifications
- [x] Calculate suggested intervals based on usage
- [x] Integrate with notification system
- [x] Add reminder preferences to user profile
- [x] Implement enable/disable functionality
- [x] Create reminder history view

## Dev Notes
- Consider using cron jobs or scheduled tasks for reminder notifications
- In a real app, integrate with the notification system created in previous stories
- Consider timezone handling for reminder scheduling
- Use historical order data to suggest optimal reminder intervals

## Testing
- Test setting up different reminder frequencies
- Test calculation of suggested intervals based on usage
- Test reminder notifications
- Test disabling the reminder system
- Test integration with notification system
- Test timezone handling
- Test reminder interval adjustments based on usage changes

## Dev Agent Record
- Agent Model Used: Qwen Code with BMAD Orchestrator
- Debug Log References: N/A
- Completion Notes: Successfully implemented refill reminder system with frontend components, scheduling logic, and backend API endpoints
- File List:
  - src/frontend/RefillReminders.js
  - src/backend/controllers/reminderController.js
  - src/backend/routes/reminderRoutes.js
  - src/backend/server.js (updated)
- Change Log: Added refill reminder functionality with usage history analysis and scheduling

## QA Results