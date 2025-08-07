import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

// Protect routes - verify JWT token
export const requireAuth = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token provided'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, user not found'
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

// Admin access
export const requireAdmin = async (req, res, next) => {
  try {
    if (req.user && req.user.userType === 'admin') {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error in admin authorization'
    });
  }
};

// Worker access
export const requireWorker = async (req, res, next) => {
  try {
    if (req.user && req.user.userType === 'worker') {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: 'Worker access required'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error in worker authorization'
    });
  }
};

// Owner access
export const requireOwner = async (req, res, next) => {
  try {
    if (req.user && req.user.userType === 'owner') {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: 'Owner access required'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error in owner authorization'
    });
  }
};

// Generate JWT token
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};