const { evaluateTx } = require('../services/fabric.service');

async function getEarningsStatement(req, res, next) {
  try {
    const { farmerID, seasonID } = req.params;
    const result = await evaluateTx(req.user.mspId, 'GetFarmerEarningsStatement', farmerID, seasonID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getEarningsHistory(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetFarmerEarningsHistory', req.params.farmerID);
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { getEarningsStatement, getEarningsHistory };
