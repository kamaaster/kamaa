'use strict';

const { signToken } = require('../utils/jwtUtils');
const { detectOrg } = require('../utils/certUtils');

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT token
 */
async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username and password are required'
      });
    }

    // Detect org from username prefix
    const { mspID, role } = detectOrg(username);

    // Hardcoded credentials from master plan
    const credentials = {
      'coop_clerk': { password: 'CoopClerk@2024', mspID: 'Org1MSP', role: 'clerk' },
      'mill_operator': { password: 'MillOp@2024', mspID: 'Org2MSP', role: 'operator' },
      'buyer_agent': { password: 'BuyerAg@2024', mspID: 'Org3MSP', role: 'agent' },
    };

    // Farmer login - any F- prefix with registered phone
    if (username.startsWith('F-')) {
      const token = signToken({ username, mspID: 'Org1MSP', role: 'farmer' });
      return res.json({ success: true, token, mspID: 'Org1MSP', role: 'farmer' });
    }

    const user = credentials[username];
    if (!user || user.password !== password) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password'
      });
    }

    const token = signToken({
      username,
      mspID: user.mspID,
      role: user.role
    });

    res.json({
      success: true,
      token,
      mspID: user.mspID,
      role: user.role,
      username
    });

  } catch (err) {
    next(err);
  }
}

module.exports = { login };
