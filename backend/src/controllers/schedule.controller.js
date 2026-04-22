'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');

async function postCollectionSchedule(req, res, next) {
  try {
    const { scheduleID, batchID, seasonID, dates, location, time } = req.body;
    await submitTransaction(req.user.mspID, 'PostCollectionSchedule',
      scheduleID, batchID, seasonID, dates, location, time);
    res.json({ success: true, message: `Schedule ${scheduleID} posted` });
  } catch (err) { next(err); }
}

async function getCollectionSchedule(req, res, next) {
  try {
    const schedule = await evaluateTransaction(req.user.mspID, 'GetCollectionSchedule', req.params.id);
    res.json({ success: true, data: schedule });
  } catch (err) { next(err); }
}

async function getAllSchedules(req, res, next) {
  try {
    const schedules = await evaluateTransaction(req.user.mspID, 'GetAllSchedules', req.query.seasonID);
    res.json({ success: true, data: schedules || [] });
  } catch (err) { next(err); }
}

module.exports = { postCollectionSchedule, getCollectionSchedule, getAllSchedules };
