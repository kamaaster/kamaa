'use strict';

const { evaluateTransaction } = require('../services/fabric.service');

async function getFarmerEarningsStatement(req, res, next) {
  try {
    const statement = await evaluateTransaction(req.user.mspID, 'GetFarmerEarningsStatement',
      req.params.farmerID, req.query.seasonID);
    res.json({ success: true, data: statement });
  } catch (err) { next(err); }
}

module.exports = { getFarmerEarningsStatement };
