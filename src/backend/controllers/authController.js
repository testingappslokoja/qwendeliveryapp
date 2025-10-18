const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto'); // For generating secure tokens

// Mock user database (in a real application, this would be a real database)
let users = [];
// Mock password reset tokens database
let resetTokens = [];

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ 
        message: 'All fields (name, email, password) are required' 
      });
    }

    // Check if user already exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User with this email already exists' 
      });
    }

    // Validate password strength (at least 8 characters)
    if (password.length < 8) {
      return res.status(400).json({ 
        message: 'Password must be at least 8 characters long' 
      });
    }

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = {
      id: users.length + 1,
      name,
      email,
      password: hashedPassword, // Never store plain text passwords
      createdAt: new Date().toISOString()
    };

    // Save user (in a real app, this would be saved to a database)
    users.push(newUser);

    // Generate JWT token for the new user
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '24h' }
    );

    // Return success response (excluding password)
    const { password: userPassword, ...userWithoutPassword } = newUser;
    res.status(201).json({ 
      message: 'User registered successfully', 
      user: userWithoutPassword,
      token 
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: 'An error occurred during registration' 
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email and password are required' 
      });
    }

    // Find user by email
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '24h' } // Token expires in 24 hours
    );

    // Return success response (excluding password)
    const { password: userPassword, ...userWithoutPassword } = user;
    res.status(200).json({ 
      message: 'Login successful', 
      user: userWithoutPassword,
      token 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'An error occurred during login' 
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate input
    if (!email) {
      return res.status(400).json({ 
        message: 'Email is required' 
      });
    }

    // Find user by email
    const user = users.find(u => u.email === email);
    if (!user) {
      // To prevent user enumeration, return success even if email doesn't exist
      return res.status(200).json({ 
        message: 'If an account with this email exists, a password reset link has been sent.' 
      });
    }

    // Generate a secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Set token expiration (1 hour from now)
    const tokenExpiry = new Date(Date.now() + 3600000); // 1 hour in milliseconds
    
    // Store the reset token
    resetTokens.push({
      token: resetToken,
      userId: user.id,
      email: user.email,
      expiresAt: tokenExpiry
    });

    // In a real app, send email with reset link using an email service
    // For this example, we'll just log the token (in a real app, never log tokens!)
    console.log(`Password reset token for ${email}: ${resetToken}`);
    console.log(`Reset link: http://localhost:3000/reset-password/${resetToken}`);
    
    // Since we're not actually sending an email, we'll return a success message
    res.status(200).json({ 
      message: 'If an account with this email exists, a password reset link has been sent.' 
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ 
      message: 'An error occurred during password reset request' 
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Validate input
    if (!token || !newPassword) {
      return res.status(400).json({ 
        message: 'Token and new password are required' 
      });
    }

    // Validate password strength
    if (newPassword.length < 8) {
      return res.status(400).json({ 
        message: 'Password must be at least 8 characters long' 
      });
    }

    // Find the reset token
    const resetTokenIndex = resetTokens.findIndex(t => t.token === token);
    if (resetTokenIndex === -1) {
      return res.status(400).json({ 
        message: 'Invalid or expired reset token' 
      });
    }

    // Get the stored token
    const resetToken = resetTokens[resetTokenIndex];

    // Check if token has expired
    if (resetToken.expiresAt < new Date()) {
      // Remove expired token
      resetTokens.splice(resetTokenIndex, 1);
      return res.status(400).json({ 
        message: 'Reset token has expired' 
      });
    }

    // Find the user
    const userIndex = users.findIndex(u => u.id === resetToken.userId);
    if (userIndex === -1) {
      return res.status(400).json({ 
        message: 'User not found' 
      });
    }

    // Hash the new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update the user's password
    users[userIndex].password = hashedPassword;

    // Remove the used reset token
    resetTokens.splice(resetTokenIndex, 1);

    res.status(200).json({ 
      message: 'Password has been reset successfully' 
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ 
      message: 'An error occurred during password reset' 
    });
  }
};

// For demonstration purposes - in a real app you'd have proper middleware
const authController = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword
};

module.exports = authController;