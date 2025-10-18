import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // Assuming React Router is used

const PasswordResetForm = () => {
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);
  
  const { token } = useParams(); // Token would come from URL params
  const navigate = useNavigate();

  // In a real app, verify the token when the component mounts
  // useEffect(() => {
  //   const verifyToken = async () => {
  //     try {
  //       const response = await fetch(`/api/auth/reset-password/verify/${token}`, {
  //         method: 'GET',
  //       });
  //       
  //       if (!response.ok) {
  //         setTokenValid(false);
  //       }
  //     } catch (error) {
  //       console.error('Token verification error:', error);
  //       setTokenValid(false);
  //     }
  //   };
  //   
  //   verifyToken();
  // }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validateForm = () => {
    const newErrors = {};

    // Password validation
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }

    // Confirm password validation
    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    if (!tokenValid) {
      setErrors({ server: 'Invalid or expired reset token' });
      return;
    }

    setIsLoading(true);
    setErrors({});
    setMessage('');

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          newPassword: formData.newPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Password reset successful
        setMessage('Password has been reset successfully! You can now log in with your new password.');
        // Optionally redirect to login after a few seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        // Handle errors from backend
        setErrors({ server: data.message || 'Password reset failed' });
      }
    } catch (error) {
      setErrors({ server: 'An error occurred during password reset' });
      console.error('Password reset error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!tokenValid) {
    return (
      <div className="password-reset-form">
        <h2>Invalid Reset Link</h2>
        <p>This password reset link is invalid or has expired. Please request a new one.</p>
        <a href="/forgot-password">Request New Reset Link</a>
      </div>
    );
  }

  return (
    <div className="password-reset-form">
      <h2>Set New Password</h2>
      <p>Enter your new password below.</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="newPassword">New Password:</label>
          <input
            type="password"
            id="newPassword"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            className={errors.newPassword ? 'error' : ''}
            disabled={isLoading}
          />
          {errors.newPassword && <span className="error-message">{errors.newPassword}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={errors.confirmPassword ? 'error' : ''}
            disabled={isLoading}
          />
          {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
        </div>
        
        {errors.server && <div className="error-message server-error">{errors.server}</div>}
        {message && <div className="success-message">{message}</div>}
        
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </div>
  );
};

export default PasswordResetForm;