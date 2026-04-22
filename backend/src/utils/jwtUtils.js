'use strict';

const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'kirinyaga_coffee_2024_secret';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Signs a JWT token
 */
function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

/**
 * Verifies a JWT token
 */
function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch (err) {
    throw new Error('Invalid or expired token');
  }
}

module.exports = { signToken, verifyToken };
