import React, { useState, useEffect } from 'react';

// Knowledge Base Article Component
const KnowledgeBaseArticle = ({ article }) => {
  return (
    <div className="kb-article">
      <h4>{article.title}</h4>
      <p>{article.excerpt}</p>
      <button className="read-more-btn">Read More</button>
    </div>
  );
};

// Support Ticket Component
const SupportTicket = ({ ticket, onReply }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'open': return 'status-open';
      case 'in-progress': return 'status-in-progress';
      case 'resolved': return 'status-resolved';
      case 'closed': return 'status-closed';
      default: return 'status-unknown';
    }
  };

  return (
    <div className="support-ticket">
      <div className="ticket-header">
        <div className="ticket-id">Ticket #{ticket.id}</div>
        <div className={`ticket-status ${getStatusClass(ticket.status)}`}>
          {ticket.status.replace('-', ' ')}
        </div>
        <div className="ticket-date">{formatDate(ticket.createdAt)}</div>
      </div>
      
      <div className="ticket-subject">
        <h4>{ticket.subject}</h4>
      </div>
      
      <div className="ticket-description">
        <p>{ticket.description}</p>
      </div>
      
      {ticket.attachments && ticket.attachments.length > 0 && (
        <div className="ticket-attachments">
          <h5>Attachments:</h5>
          <ul>
            {ticket.attachments.map((attachment, index) => (
              <li key={index}>
                <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                  {attachment.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {ticket.messages && ticket.messages.length > 0 && (
        <div className="ticket-messages">
          <h5>Support Messages:</h5>
          {ticket.messages.map((message, index) => (
            <div key={index} className={`message ${message.from === 'user' ? 'user-message' : 'support-message'}`}>
              <div className="message-header">
                <span className="message-sender">{message.from === 'user' ? 'You' : 'Support'}</span>
                <span className="message-date">{formatDate(message.timestamp)}</span>
              </div>
              <p>{message.content}</p>
            </div>
          ))}
        </div>
      )}
      
      {onReply && ticket.status !== 'resolved' && ticket.status !== 'closed' && (
        <div className="ticket-reply">
          <textarea 
            placeholder="Type your reply here..."
            rows="3"
            onChange={(e) => onReply(e.target.value)}
          ></textarea>
          <button>Send Reply</button>
        </div>
      )}
    </div>
  );
};

// Support Form Component
const SupportForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    subject: '',
    category: 'general',
    description: '',
    priority: 'normal'
  });
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState(null);

  const validateForm = () => {
    if (!formData.subject.trim()) {
      setError('Subject is required');
      return false;
    }
    
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    
    if (formData.description.trim().length < 10) {
      setError('Description must be at least 10 characters');
      return false;
    }
    
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const ticketData = {
      ...formData,
      attachments: attachments,
      createdAt: new Date().toISOString()
    };

    onSubmit(ticketData);
    
    // Reset form
    setFormData({
      subject: '',
      category: 'general',
      description: '',
      priority: 'normal'
    });
    setAttachments([]);
    setError(null);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map(file => ({
      name: file.name,
      size: file.size,
      type: file.type,
      // In a real app, we would upload the file and get a URL
      url: URL.createObjectURL(file) // For demo purposes only
    }));
    
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (indexToRemove) => {
    setAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="support-form">
      <h3>Submit a Support Ticket</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category:</label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              <option value="general">General Inquiry</option>
              <option value="order">Order Issue</option>
              <option value="delivery">Delivery Problem</option>
              <option value="billing">Billing Question</option>
              <option value="technical">Technical Issue</option>
              <option value="feedback">Feedback</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="priority">Priority:</label>
            <select
              id="priority"
              value={formData.priority}
              onChange={(e) => setFormData({...formData, priority: e.target.value})}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="subject">Subject:</label>
          <input
            type="text"
            id="subject"
            value={formData.subject}
            onChange={(e) => setFormData({...formData, subject: e.target.value})}
            placeholder="Briefly describe your issue"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            placeholder="Please provide detailed information about your issue..."
            rows="5"
          ></textarea>
        </div>
        
        <div className="form-group">
          <label>Attachments:</label>
          <div className="file-upload">
            <input 
              type="file" 
              id="attachments" 
              onChange={handleFileChange}
              multiple
            />
            <label htmlFor="attachments" className="file-upload-label">
              Choose files or drag them here
            </label>
          </div>
          
          {attachments.length > 0 && (
            <div className="attachments-list">
              {attachments.map((attachment, index) => (
                <div key={index} className="attachment-item">
                  <span>{attachment.name} ({(attachment.size / 1024).toFixed(1)} KB)</span>
                  <button 
                    type="button" 
                    className="remove-attachment-btn"
                    onClick={() => removeAttachment(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <button type="submit" className="submit-ticket-btn">
          Submit Ticket
        </button>
      </form>
    </div>
  );
};

// Help Center Main Component
const HelpCenter = () => {
  const [activeTab, setActiveTab] = useState('search'); // search, tickets, kb, contact
  const [searchTerm, setSearchTerm] = useState('');
  const [tickets, setTickets] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  
  // Mock knowledge base articles
  const knowledgeBaseArticles = [
    {
      id: 1,
      title: 'How do I track my delivery?',
      excerpt: 'Learn how to track your gas cylinder delivery in real-time using our tracking system.',
      category: 'delivery'
    },
    {
      id: 2,
      title: 'What are the delivery time slots?',
      excerpt: 'Information about our delivery time slots and how to schedule your delivery.',
      category: 'delivery'
    },
    {
      id: 3,
      title: 'How do I update my delivery address?',
      excerpt: 'Step-by-step guide to updating your delivery address in your account.',
      category: 'account'
    },
    {
      id: 4,
      title: 'Payment options and methods',
      excerpt: 'Details about the payment methods we accept and how to manage your payments.',
      category: 'billing'
    },
    {
      id: 5,
      title: 'Delivery fees and charges',
      excerpt: 'Information about our delivery fees and any additional charges.',
      category: 'billing'
    }
  ];

  // Mock support tickets
  useEffect(() => {
    const mockTickets = [
      {
        id: 'TKT-1001',
        subject: 'Delivery not received',
        description: 'My order was marked as delivered but I did not receive it.',
        status: 'in-progress',
        category: 'delivery',
        priority: 'high',
        createdAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        attachments: [
          { name: 'order_screenshot.png', url: '#' }
        ],
        messages: [
          {
            from: 'user',
            content: 'I placed an order but it shows as delivered even though I never received it.',
            timestamp: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
          },
          {
            from: 'support',
            content: 'Thank you for contacting us. We are investigating this issue with the delivery driver.',
            timestamp: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
          }
        ]
      },
      {
        id: 'TKT-1002',
        subject: 'Cylinder size not as ordered',
        description: 'Received a different cylinder size than what I ordered.',
        status: 'open',
        category: 'order',
        priority: 'normal',
        createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        attachments: [],
        messages: [
          {
            from: 'user',
            content: 'I ordered a 12.5kg cylinder but received a 6kg cylinder instead.',
            timestamp: new Date(Date.now() - 172800000).toISOString()
          }
        ]
      }
    ];
    
    setTickets(mockTickets);
  }, []);

  // Mock submit ticket function
  const handleSubmitTicket = (ticketData) => {
    const newTicket = {
      id: `TKT-${1000 + tickets.length + 1}`,
      ...ticketData,
      status: 'open',
      messages: [
        {
          from: 'user',
          content: ticketData.description,
          timestamp: ticketData.createdAt
        }
      ]
    };
    
    setTickets(prev => [newTicket, ...prev]);
    setActiveTab('tickets');
  };

  // Filter knowledge base articles based on search
  const filteredArticles = knowledgeBaseArticles.filter(article => 
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleReply = (ticketId, message) => {
    setTickets(prev => 
      prev.map(ticket => 
        ticket.id === ticketId 
          ? { 
              ...ticket, 
              messages: [
                ...ticket.messages, 
                { 
                  from: 'user', 
                  content: message, 
                  timestamp: new Date().toISOString() 
                }
              ] 
            } 
          : ticket
      )
    );
  };

  return (
    <div className="help-center">
      <h2>Help Center</h2>
      
      <div className="help-center-tabs">
        <button 
          className={activeTab === 'search' ? 'active' : ''}
          onClick={() => setActiveTab('search')}
        >
          Search
        </button>
        <button 
          className={activeTab === 'tickets' ? 'active' : ''}
          onClick={() => setActiveTab('tickets')}
        >
          My Tickets
        </button>
        <button 
          className={activeTab === 'kb' ? 'active' : ''}
          onClick={() => setActiveTab('kb')}
        >
          Knowledge Base
        </button>
        <button 
          className={activeTab === 'contact' ? 'active' : ''}
          onClick={() => setActiveTab('contact')}
        >
          Contact Us
        </button>
      </div>
      
      <div className="help-center-content">
        {activeTab === 'search' && (
          <div className="search-tab">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search for help articles, FAQs, or submit a ticket..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button>Search</button>
            </div>
            
            {searchTerm && (
              <div className="search-results">
                <h3>Search Results</h3>
                {filteredArticles.length > 0 ? (
                  filteredArticles.map(article => (
                    <KnowledgeBaseArticle key={article.id} article={article} />
                  ))
                ) : (
                  <p>No articles found. Try a different search term.</p>
                )}
              </div>
            )}
            
            <div className="popular-articles">
              <h3>Popular Articles</h3>
              {knowledgeBaseArticles.slice(0, 3).map(article => (
                <KnowledgeBaseArticle key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}
        
        {activeTab === 'tickets' && (
          <div className="tickets-tab">
            <div className="tickets-header">
              <h3>My Support Tickets</h3>
              <button 
                className="new-ticket-btn"
                onClick={() => setActiveTab('contact')}
              >
                + New Ticket
              </button>
            </div>
            
            {tickets.length > 0 ? (
              tickets.map(ticket => (
                <SupportTicket 
                  key={ticket.id} 
                  ticket={ticket} 
                  onReply={(message) => handleReply(ticket.id, message)}
                />
              ))
            ) : (
              <p>You don't have any support tickets yet.</p>
            )}
          </div>
        )}
        
        {activeTab === 'kb' && (
          <div className="kb-tab">
            <h3>Knowledge Base</h3>
            <div className="kb-categories">
              <div className="kb-category">
                <h4>Account & Profile</h4>
                {knowledgeBaseArticles
                  .filter(article => article.category === 'account')
                  .map(article => (
                    <KnowledgeBaseArticle key={article.id} article={article} />
                  ))}
              </div>
              
              <div className="kb-category">
                <h4>Orders & Delivery</h4>
                {knowledgeBaseArticles
                  .filter(article => article.category === 'delivery')
                  .map(article => (
                    <KnowledgeBaseArticle key={article.id} article={article} />
                  ))}
              </div>
              
              <div className="kb-category">
                <h4>Billing & Payments</h4>
                {knowledgeBaseArticles
                  .filter(article => article.category === 'billing')
                  .map(article => (
                    <KnowledgeBaseArticle key={article.id} article={article} />
                  ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'contact' && (
          <div className="contact-tab">
            <SupportForm onSubmit={handleSubmitTicket} />
            
            <div className="contact-options">
              <h3>Other Ways to Get Help</h3>
              <div className="contact-methods">
                <div className="contact-method">
                  <h4>Phone Support</h4>
                  <p>Call us at <strong>0800-123-4567</strong></p>
                  <p>Available: Mon-Fri, 8AM-8PM; Sat-Sun, 9AM-5PM</p>
                </div>
                
                <div className="contact-method">
                  <h4>Live Chat</h4>
                  <p>Chat with our support team in real-time</p>
                  <button className="chat-btn">Start Chat</button>
                </div>
                
                <div className="contact-method">
                  <h4>Email Support</h4>
                  <p>Send us an email at <strong>support@qwendelivery.com</strong></p>
                  <p>We typically respond within 24 hours</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpCenter;