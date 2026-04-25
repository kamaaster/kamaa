const { generateToken } = require('../utils/jwtUtils');

// Hardcoded operators — in production use a database
const OPERATORS = {
  coop_clerk:    { password: 'CoopClerk@2024',  role: 'clerk',    mspId: 'Org1MSP' },
  mill_operator: { password: 'MillOp@2024',      role: 'operator', mspId: 'Org2MSP' },
  buyer_agent:   { password: 'BuyerAg@2024',     role: 'agent',    mspId: 'Org3MSP' },
};

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Check operator accounts first
    const op = OPERATORS[username];
    if (op && op.password === password) {
      const token = generateToken({ username, role: op.role, mspId: op.mspId });
      return res.json({ token, role: op.role, mspId: op.mspId, username });
    }

    // Farmer login — username is farmerID e.g. F-001, password is phone number
    if (username.startsWith('F-')) {
      const { evaluateTx } = require('../services/fabric.service');
      const farmer = await evaluateTx('Org1MSP', 'GetFarmerByID', username);
      if (!farmer) return res.status(401).json({ error: 'Farmer not found' });
      if (farmer.phone !== password) return res.status(401).json({ error: 'Invalid credentials' });
      const token = generateToken({ username, role: 'farmer', mspId: 'Org1MSP', farmerID: username });
      return res.json({ token, role: 'farmer', mspId: 'Org1MSP', username, farmerID: username });
    }

    return res.status(401).json({ error: 'Invalid credentials' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login };
