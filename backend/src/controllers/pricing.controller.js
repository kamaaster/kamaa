const { submitTx, evaluateTx } = require('../services/fabric.service');

async function setFloorPrice(req, res, next) {
  try {
    const { seasonID, aaPrice, abPrice, cPrice } = req.body;
    const result = await submitTx(req.user.mspId, 'SetFloorPrice',
      seasonID, String(aaPrice), String(abPrice), String(cPrice));
    res.json(result);
  } catch (err) { next(err); }
}

async function setDeductionRates(req, res, next) {
  try {
    const { seasonID, millingPct, levyPct } = req.body;
    const result = await submitTx(req.user.mspId, 'SetDeductionRates',
      seasonID, String(millingPct), String(levyPct));
    res.json(result);
  } catch (err) { next(err); }
}

async function getFloorPrice(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetFloorPrice', req.params.seasonID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getDeductionRates(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetDeductionRates', req.params.seasonID);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { setFloorPrice, setDeductionRates, getFloorPrice, getDeductionRates };
