'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');

async function setFloorPrice(req, res, next) {
  try {
    const { seasonID, aa, ab, c } = req.body;
    await submitTransaction(req.user.mspID, 'SetFloorPrice',
      seasonID, String(aa), String(ab), String(c));
    res.json({ success: true, message: `Floor prices set for season ${seasonID}` });
  } catch (err) { next(err); }
}

async function setDeductionRates(req, res, next) {
  try {
    const { seasonID, millingPct, transportFlat, levyPct } = req.body;
    await submitTransaction(req.user.mspID, 'SetDeductionRates',
      seasonID, String(millingPct), String(transportFlat), String(levyPct));
    res.json({ success: true, message: `Deduction rates set for season ${seasonID}` });
  } catch (err) { next(err); }
}

async function getDeductionRates(req, res, next) {
  try {
    const rates = await evaluateTransaction(req.user.mspID, 'GetDeductionRates', req.params.seasonID);
    res.json({ success: true, data: rates });
  } catch (err) { next(err); }
}

async function getFloorPrice(req, res, next) {
  try {
    const price = await evaluateTransaction(req.user.mspID, 'GetFloorPrice', req.params.seasonID);
    res.json({ success: true, data: price });
  } catch (err) { next(err); }
}

module.exports = { setFloorPrice, setDeductionRates, getDeductionRates, getFloorPrice };
