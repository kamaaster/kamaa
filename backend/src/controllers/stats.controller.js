const { evaluateTx } = require('../services/fabric.service');

async function getCoopDailyStats(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetCoopDailyStats', req.params.seasonID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getMonthlyStats(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetMonthlyStats', req.params.seasonID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getPurchasedBatches(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetPurchasedBatches');
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { getCoopDailyStats, getMonthlyStats, getPurchasedBatches };
