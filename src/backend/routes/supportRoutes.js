const express = require('express');
const { 
  getUserTickets,
  getTicketById,
  createTicket,
  updateTicket,
  closeTicket,
  getTicketStatus
} = require('../controllers/supportController');

const router = express.Router();

// GET /api/support/tickets/user/:userId - Get all tickets for a user
router.get('/tickets/user/:userId', getUserTickets);

// GET /api/support/tickets/:ticketId - Get a specific ticket
router.get('/tickets/:ticketId', getTicketById);

// POST /api/support/tickets/user/:userId - Create a new ticket for a user
router.post('/tickets/user/:userId', createTicket);

// PUT /api/support/tickets/:ticketId - Update a ticket (for adding replies, etc.)
router.put('/tickets/:ticketId', updateTicket);

// PUT /api/support/tickets/:ticketId/close - Close a ticket
router.put('/tickets/:ticketId/close', closeTicket);

// GET /api/support/tickets/:ticketId/status - Get ticket status
router.get('/tickets/:ticketId/status', getTicketStatus);

module.exports = router;