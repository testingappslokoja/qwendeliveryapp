import React, { useState, useEffect } from 'react';

// Star Rating Component
const StarRating = ({ rating, onRatingChange, editable = true }) => {
  const [hoverRating, setHoverRating] = useState(0);
  
  const handleClick = (starIndex) => {
    if (editable && onRatingChange) {
      onRatingChange(starIndex);
    }
  };
  
  const handleMouseEnter = (starIndex) => {
    if (editable) {
      setHoverRating(starIndex);
    }
  };
  
  const handleMouseLeave = () => {
    if (editable) {
      setHoverRating(0);
    }
  };

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((starIndex) => (
        <span
          key={starIndex}
          className={`star ${starIndex <= (hoverRating || rating) ? 'filled' : 'empty'} ${editable ? 'editable' : ''}`}
          onClick={() => handleClick(starIndex)}
          onMouseEnter={() => handleMouseEnter(starIndex)}
          onMouseLeave={handleMouseLeave}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const FeedbackForm = ({ orderId, onSubmit, initialFeedback = null }) => {
  const [rating, setRating] = useState(initialFeedback?.rating || 0);
  const [comment, setComment] = useState(initialFeedback?.comment || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const validateForm = () => {
    if (rating < 1 || rating > 5) {
      setError('Please select a rating between 1 and 5 stars');
      return false;
    }
    
    if (!comment.trim()) {
      setError('Please provide a comment');
      return false;
    }
    
    if (comment.trim().length < 10) {
      setError('Comment must be at least 10 characters');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const feedbackData = {
        orderId,
        rating,
        comment: comment.trim()
      };

      await onSubmit(feedbackData);
      
      // Reset form if it was a new feedback
      if (!initialFeedback) {
        setRating(0);
        setComment('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-form">
      <h3>{initialFeedback ? 'Update Your Review' : 'Rate Your Delivery'}</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Rating:</label>
          <StarRating 
            rating={rating} 
            onRatingChange={setRating} 
            editable={!loading}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="comment">Your Feedback:</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with the delivery service..."
            rows="4"
            disabled={loading}
            maxLength="500"
          />
          <div className="char-count">{comment.length}/500</div>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : (initialFeedback ? 'Update Review' : 'Submit Review')}
        </button>
        
        {initialFeedback && (
          <button 
            type="button" 
            className="cancel-btn"
            onClick={() => {
              setRating(initialFeedback.rating);
              setComment(initialFeedback.comment);
            }}
            disabled={loading}
          >
            Cancel
          </button>
        )}
      </form>
    </div>
  );
};

const FeedbackDisplay = ({ feedback }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="feedback-display">
      <div className="feedback-header">
        <div className="rating-summary">
          <StarRating rating={feedback.rating} editable={false} />
          <span className="rating-value">{feedback.rating}/5</span>
        </div>
        <div className="feedback-date">{formatDate(feedback.createdAt)}</div>
      </div>
      
      <div className="feedback-comment">
        {feedback.comment}
      </div>
    </div>
  );
};

const OrderWithFeedback = ({ order, onFeedbackSubmit }) => {
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load feedback for this order
  useEffect(() => {
    const loadFeedback = async () => {
      setLoading(true);
      try {
        // In a real app, this would be an API call to fetch feedback
        // For this example, we'll use mock data
        if (order.id === 'ORDER-1001') {
          setOrderFeedback({
            id: 'feedback-1',
            orderId: order.id,
            rating: 4,
            comment: 'The delivery was on time and the driver was very polite. Great service!',
            createdAt: new Date().toISOString()
          });
        } else if (order.id === 'ORDER-1002') {
          setOrderFeedback({
            id: 'feedback-2',
            orderId: order.id,
            rating: 5,
            comment: 'Excellent service! Cylinder was delivered safely and quickly.',
            createdAt: new Date(Date.now() - 86400000).toISOString() // Yesterday
          });
        }
      } finally {
        setLoading(false);
      }
    };

    loadFeedback();
  }, [order.id]);

  const handleSubmit = async (feedbackData) => {
    try {
      // In a real app, this would be an API call to submit feedback
      const newFeedback = {
        id: `feedback-${Date.now()}`,
        ...feedbackData,
        createdAt: new Date().toISOString()
      };
      
      setOrderFeedback(newFeedback);
      setShowFeedbackForm(false);
      
      // Call parent handler
      await onFeedbackSubmit(newFeedback);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  // Determine if feedback can be submitted (only for delivered orders)
  const canSubmitFeedback = order.status === 'delivered' && !orderFeedback;
  const canUpdateFeedback = order.status === 'delivered' && orderFeedback;

  return (
    <div className="order-with-feedback">
      <div className="order-info">
        <h4>Order {order.id}</h4>
        <p><strong>Status:</strong> {order.status.replace('_', ' ')}</p>
        <p><strong>Delivered:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
        <p><strong>Cylinder:</strong> {order.quantity} x {order.cylinderSize}kg</p>
        <p><strong>Total:</strong> ₦{order.total.toLocaleString()}</p>
      </div>
      
      {loading ? (
        <p>Loading feedback...</p>
      ) : orderFeedback ? (
        <div className="feedback-section">
          <h4>Your Review</h4>
          <FeedbackDisplay feedback={orderFeedback} />
          {canUpdateFeedback && (
            <button 
              className="update-feedback-btn"
              onClick={() => setShowFeedbackForm(!showFeedbackForm)}
            >
              {showFeedbackForm ? 'Cancel' : 'Update Review'}
            </button>
          )}
        </div>
      ) : (
        canSubmitFeedback && (
          <button 
            className="leave-feedback-btn"
            onClick={() => setShowFeedbackForm(!showFeedbackForm)}
          >
            Leave Review
          </button>
        )
      )}
      
      {showFeedbackForm && (
        <FeedbackForm 
          orderId={order.id}
          onSubmit={handleSubmit}
          initialFeedback={orderFeedback}
        />
      )}
    </div>
  );
};

const DeliveryFeedback = ({ orders }) => {
  const [allFeedback, setAllFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  // Calculate average rating
  const calculateAverageRating = () => {
    if (allFeedback.length === 0) return 0;
    const total = allFeedback.reduce((sum, feedback) => sum + feedback.rating, 0);
    return (total / allFeedback.length).toFixed(1);
  };

  // Load all feedback
  useEffect(() => {
    const loadAllFeedback = async () => {
      setLoading(true);
      try {
        // In a real app, this would be an API call to fetch all feedback
        // For this example, we'll use mock data
        const mockFeedback = [
          {
            id: 'feedback-1',
            orderId: 'ORDER-1001',
            rating: 4,
            comment: 'The delivery was on time and the driver was very polite. Great service!',
            createdAt: new Date().toISOString()
          },
          {
            id: 'feedback-2',
            orderId: 'ORDER-1002',
            rating: 5,
            comment: 'Excellent service! Cylinder was delivered safely and quickly.',
            createdAt: new Date(Date.now() - 86400000).toISOString()
          },
          {
            id: 'feedback-3',
            orderId: 'ORDER-1003',
            rating: 3,
            comment: 'Delivery was okay but the timing was a bit delayed from what was promised.',
            createdAt: new Date(Date.now() - 172800000).toISOString()
          }
        ];
        
        setAllFeedback(mockFeedback);
      } finally {
        setLoading(false);
      }
    };

    loadAllFeedback();
  }, []);

  if (loading) {
    return <div className="delivery-feedback">Loading feedback...</div>;
  }

  return (
    <div className="delivery-feedback">
      <h2>Delivery Feedback & Ratings</h2>
      
      <div className="feedback-summary">
        <h3>Service Rating</h3>
        <div className="rating-summary">
          <StarRating rating={calculateAverageRating()} editable={false} />
          <span className="average-rating">{calculateAverageRating()} / 5</span>
          <span className="total-reviews">({allFeedback.length} reviews)</span>
        </div>
      </div>
      
      <div className="feedback-history">
        <h3>Your Feedback History</h3>
        {orders && orders.length > 0 ? (
          orders.map(order => (
            <OrderWithFeedback 
              key={order.id} 
              order={order} 
              onFeedbackSubmit={() => {}} // Handle feedback submission
            />
          ))
        ) : (
          <p>No orders available for feedback.</p>
        )}
      </div>
      
      {allFeedback.length > 0 && (
        <div className="recent-feedback">
          <h3>Recent Reviews</h3>
          {allFeedback.slice(0, 5).map(feedback => (
            <div key={feedback.id} className="review-card">
              <div className="review-header">
                <StarRating rating={feedback.rating} editable={false} />
                <span className="review-date">{new Date(feedback.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="review-text">{feedback.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeliveryFeedback;