const { evaluateTx } = require('../services/fabric.service');

async function getFarmerAuditLog(req, res, next) {
  try {
    const { farmerID, seasonID } = req.params;
    const result = await evaluateTx(req.user.mspId, 'GetFarmerAuditLog', farmerID, seasonID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getHistoryForBatch(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetHistoryForBatch', req.params.batchID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getHistoryForFarmer(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetHistoryForFarmer', req.params.farmerID);
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { getFarmerAuditLog, getHistoryForBatch, getHistoryForFarmer };
