const { submitTx, evaluateTx } = require('../services/fabric.service');

async function startSeason(req, res, next) {
  try {
    const { seasonID, startDate } = req.body;
    const result = await submitTx(req.user.mspId, 'StartSeason', seasonID, startDate);
    res.json(result);
  } catch (err) { next(err); }
}

async function closeSeason(req, res, next) {
  try {
    const { seasonID, endDate } = req.body;
    const result = await submitTx(req.user.mspId, 'CloseSeason', seasonID, endDate);
    res.json(result);
  } catch (err) { next(err); }
}

async function getAllSeasons(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetAllSeasons');
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getSeasonByID(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetSeasonByID', req.params.seasonID);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { startSeason, closeSeason, getAllSeasons, getSeasonByID };
