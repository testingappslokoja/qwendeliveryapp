// In-memory storage for support tickets (in a real app, use a database)
let tickets = [];
let ticketIdCounter = 1000;

// Validate ticket data
const validateTicket = (ticketData) => {
  const errors = [];
  
  if (!ticketData.subject || ticketData.subject.trim().length < 3) {
    errors.push('Subject must be at least 3 characters');
  }
  
  if (!ticketData.description || ticketData.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters');
  }
  
  const validCategories = ['general', 'order', 'delivery', 'billing', 'technical', 'feedback'];
  if (!validCategories.includes(ticketData.category)) {
    errors.push('Invalid category');
  }
  
  const validPriorities = ['low', 'normal', 'high', 'urgent'];
  if (ticketData.priority && !validPriorities.includes(ticketData.priority)) {
    errors.push('Invalid priority level');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Get all tickets for a user
const getUserTickets = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Filter tickets for this user
    const userTickets = tickets
      .filter(ticket => ticket.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // Sort by newest first

    res.status(200).json({ tickets: userTickets });
  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving tickets' 
    });
  }
};

// Get a specific ticket
const getTicketById = async (req, res) => {
  try {
    const { ticketId } = req.params;
    
    // Find the ticket
    const ticket = tickets.find(t => t.id.toString() === ticketId);
    
    if (!ticket) {
      return res.status(404).json({ 
        message: 'Ticket not found' 
      });
    }

    res.status(200).json({ ticket });
  } catch (error) {
    console.error('Get ticket by ID error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving the ticket' 
    });
  }
};

// Create a new ticket
const createTicket = async (req, res) => {
  try {
    const { userId } = req.params;
    const ticketData = req.body;

    // Validate the ticket data
    const validation = validateTicket(ticketData);
    if (!validation.isValid) {
      return res.status(400).json({ 
        message: 'Invalid ticket data',
        errors: validation.errors
      });
    }

    // Create new ticket
    const newTicket = {
      id: `TKT-${++ticketIdCounter}`,
      userId,
      ...ticketData,
      status: 'open',
      priority: ticketData.priority || 'normal',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Add to the list
    tickets.push(newTicket);

    res.status(201).json({ 
      message: 'Ticket created successfully',
      ticket: newTicket
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ 
      message: 'An error occurred while creating the ticket' 
    });
  }
};

// Update a ticket (for adding replies or changing status)
const updateTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const updateData = req.body;

    // Find the ticket
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex === -1) {
      return res.status(404).json({ 
        message: 'Ticket not found' 
      });
    }

    // Update the ticket
    const updatedTicket = {
      ...tickets[ticketIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Add message if provided
    if (updateData.message) {
      if (!updatedTicket.messages) {
        updatedTicket.messages = [];
      }
      updatedTicket.messages.push({
        from: updateData.from || 'user',
        content: updateData.message,
        timestamp: new Date().toISOString()
      });
    }

    tickets[ticketIndex] = updatedTicket;

    res.status(200).json({ 
      message: 'Ticket updated successfully',
      ticket: updatedTicket
    });
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({ 
      message: 'An error occurred while updating the ticket' 
    });
  }
};

// Close a ticket
const closeTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;

    // Find the ticket
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex === -1) {
      return res.status(404).json({ 
        message: 'Ticket not found' 
      });
    }

    // Update the ticket status to closed
    tickets[ticketIndex] = {
      ...tickets[ticketIndex],
      status: 'closed',
      updatedAt: new Date().toISOString()
    };

    res.status(200).json({ 
      message: 'Ticket closed successfully',
      ticket: tickets[ticketIndex]
    });
  } catch (error) {
    console.error('Close ticket error:', error);
    res.status(500).json({ 
      message: 'An error occurred while closing the ticket' 
    });
  }
};

// Get ticket status
const getTicketStatus = async (req, res) => {
  try {
    const { ticketId } = req.params;
    
    // Find the ticket
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) {
      return res.status(404).json({ 
        message: 'Ticket not found' 
      });
    }

    res.status(200).json({ 
      id: ticket.id,
      status: ticket.status,
      updatedAt: ticket.updatedAt
    });
  } catch (error) {
    console.error('Get ticket status error:', error);
    res.status(500).json({ 
      message: 'An error occurred while retrieving ticket status' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const supportController = {
  getUserTickets,
  getTicketById,
  createTicket,
  updateTicket,
  closeTicket,
  getTicketStatus
};

module.exports = supportController;