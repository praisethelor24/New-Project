// BackendTutorial/middleware.js
// Middleware: functions that run on every request (or specific routes)
// Middleware is like a security guard and logger at the door of each route

const jwt = require('jsonwebtoken');

// Middleware: check if request has a valid JWT token
// JWT (JSON Web Token) is a way to safely pass info from client to server
// The token proves the user is logged in without storing a session
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]; // Extract token from "Bearer <token>"
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    // Verify the token with the secret key
    // If valid, attach user info to req.user for use in the route handler
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // decoded = { id, email, role, iat, exp }
    next(); // Allow request to proceed to the route handler
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Middleware: allow only health officials
// Used before route handlers that should only be accessible to health staff
function requireHealth(req, res, next) {
  if (req.user?.role !== 'health') {
    return res.status(403).json({ error: 'Access denied. Health official role required.' });
  }
  next();
}

// Middleware: allow only students
function requireStudent(req, res, next) {
  if (req.user?.role !== 'student') {
    return res.status(403).json({ error: 'Access denied. Student role required.' });
  }
  next();
}

// Middleware: log all requests
// Helpful for debugging and monitoring what's happening
function logRequest(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
}

module.exports = { authMiddleware, requireHealth, requireStudent, logRequest };
