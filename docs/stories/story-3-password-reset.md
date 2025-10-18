# Story: Password Reset

## Status
Ready for Review

## Story
As a user, I want to be able to reset my password if I forget it so that I can regain access to my account.

## Acceptance Criteria
- Given I am on the login page, when I click 'Forgot Password', then I should be taken to the password reset request page
- Given I enter my email on the password reset page, when I submit the form, then I should receive an email with a password reset link
- Given I receive a password reset email, when I click the reset link, then I should be taken to a secure page to enter a new password
- Given I enter a new password in the reset form, when I submit it, then my password should be updated and I should be able to log in with the new password
- Given I access an invalid or expired reset link, when I try to reset my password, then I should see an appropriate error message
- Given I enter a weak password, when I submit the reset form, then I should see a validation error

## Tasks
- [x] Create password reset request form UI component
- [x] Create password reset form UI component (for setting new password)
- [x] Implement frontend validation for reset forms
- [x] Create backend API endpoint for requesting password reset
- [x] Implement password reset token generation and storage
- [x] Create email service for sending reset links (simulated)
- [x] Create backend API endpoint for resetting password with token
- [x] Implement password validation for reset
- [x] Update token-based authentication for reset process

## Subtasks
- [x] Design password reset request form
- [x] Design password reset form with token validation
- [x] Add form validation for both forms
- [x] Create API endpoint /api/auth/forgot-password
- [x] Create API endpoint /api/auth/reset-password
- [x] Generate secure reset tokens with expiration
- [x] Simulate email sending with reset link
- [x] Validate reset token before allowing password change
- [x] Hash and store new password
- [x] Invalidate reset token after use

## Dev Notes
- Use secure token generation (e.g., crypto.randomBytes)
- Set appropriate token expiration time (e.g., 1 hour)
- Implement rate limiting for reset requests
- In a real app, integrate with actual email service (e.g., SendGrid, AWS SES)

## Testing
- Test password reset request with valid email
- Test password reset request with invalid email
- Test password reset with valid token
- Test password reset with invalid/expired token
- Test password reset with weak password
- Test token expiration handling
- Test rate limiting for reset requests

## Dev Agent Record
- Agent Model Used: Qwen Code with BMAD Orchestrator
- Debug Log References: N/A
- Completion Notes: Successfully implemented password reset functionality with request form, reset form, and backend API endpoints
- File List:
  - src/frontend/PasswordResetRequestForm.js
  - src/frontend/PasswordResetForm.js
  - src/backend/controllers/authController.js (updated)
  - src/backend/routes/authRoutes.js (updated)
- Change Log: Added password reset functionality to auth system

## QA Results