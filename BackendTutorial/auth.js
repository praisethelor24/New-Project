// BackendTutorial/auth.js
// Authentication helpers: password hashing and JWT token generation

const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Hash a password using bcrypt
// bcrypt is slow on purpose — makes it hard for attackers to brute-force passwords
// Returns a hash (one-way encryption) that can be verified later
async function hashPassword(password) {
  const salt = await bcryptjs.genSalt(10); // Generate random salt
  return bcryptjs.hash(password, salt);
}

// Compare plain password with stored hash
// Returns true if they match, false otherwise
async function verifyPassword(password, hash) {
  return bcryptjs.compare(password, hash);
}

// Generate a JWT token for a user
// This token will be sent to the client and included in future requests
// It contains user info (id, email, role) and an expiration time
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
}

module.exports = { hashPassword, verifyPassword, generateToken };
