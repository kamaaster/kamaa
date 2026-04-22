'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');

async function startSeason(req, res, next) {
  try {
    const { seasonID, startDate } = req.body;
    await submitTransaction(req.user.mspID, 'StartSeason', seasonID, startDate);
    res.json({ success: true, message: `Season ${seasonID} started` });
  } catch (err) { next(err); }
}

async function closeSeason(req, res, next) {
  try {
    const { id } = req.params;
    const { endDate } = req.body;
    await submitTransaction(req.user.mspID, 'CloseSeason', id, endDate);
    res.json({ success: true, message: `Season ${id} closed` });
  } catch (err) { next(err); }
}

async function getAllSeasons(req, res, next) {
  try {
    const seasons = await evaluateTransaction(req.user.mspID, 'GetAllSeasons');
    res.json({ success: true, data: seasons || [] });
  } catch (err) { next(err); }
}

async function getSeasonByID(req, res, next) {
  try {
    const season = await evaluateTransaction(req.user.mspID, 'GetSeasonByID', req.params.id);
    res.json({ success: true, data: season });
  } catch (err) { next(err); }
}

module.exports = { startSeason, closeSeason, getAllSeasons, getSeasonByID };
