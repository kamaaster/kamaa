'use strict';

const { evaluateTransaction } = require('../services/fabric.service');

async function getCoopDailyStats(req, res, next) {
  try {
    const stats = await evaluateTransaction(req.user.mspID, 'GetCoopDailyStats', req.query.seasonID);
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
}

async function getFarmerAuditTrail(req, res, next) {
  try {
    const trail = await evaluateTransaction(req.user.mspID, 'GetFarmerAuditTrail', req.params.farmerID);
    res.json({ success: true, data: trail || [] });
  } catch (err) { next(err); }
}

module.exports = { getCoopDailyStats, getFarmerAuditTrail };
