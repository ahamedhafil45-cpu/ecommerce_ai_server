const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json(
        errorResponse('Not authorized, no token provided', 401)
      );
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json(
          errorResponse('Not authorized, user not found', 401)
        );
      }

      next();
    } catch (error) {
      return res.status(401).json(
        errorResponse('Not authorized, token failed', 401)
      );
    }
  } catch (error) {
    return res.status(500).json(
      errorResponse('Server error in auth middleware', 500)
    );
  }
};

// Admin only middleware
const adminOnly = async (req, res, next) => {
  try {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      return res.status(403).json(
        errorResponse('Not authorized as admin', 403)
      );
    }
  } catch (error) {
    return res.status(500).json(
      errorResponse('Server error in admin middleware', 500)
    );
  }
};

module.exports = { protect, adminOnly };
