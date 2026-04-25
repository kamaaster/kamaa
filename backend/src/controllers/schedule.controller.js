const { submitTx, evaluateTx } = require('../services/fabric.service');

async function postSchedule(req, res, next) {
  try {
    const { seasonID, dates, time } = req.body;
    const datesCSV = Array.isArray(dates) ? dates.join(',') : dates;
    const result = await submitTx(req.user.mspId, 'PostCollectionSchedule', seasonID, datesCSV, time);
    res.json(result);
  } catch (err) { next(err); }
}

async function getAllSchedules(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetAllSchedules', req.params.seasonID);
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { postSchedule, getAllSchedules };
