const { submitTx, evaluateTx } = require('../services/fabric.service');

async function recordLoan(req, res, next) {
  try {
    const { farmerID, seasonID, amount } = req.body;
    const result = await submitTx(req.user.mspId, 'RecordLoan', farmerID, seasonID, String(amount));
    res.json(result);
  } catch (err) { next(err); }
}

async function getFarmerLoans(req, res, next) {
  try {
    const { farmerID, seasonID } = req.params;
    const result = await evaluateTx(req.user.mspId, 'GetFarmerLoans', farmerID, seasonID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getFarmerCreditLimit(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetFarmerCreditLimit', req.params.farmerID);
    res.json({ creditLimit: result });
  } catch (err) { next(err); }
}

module.exports = { recordLoan, getFarmerLoans, getFarmerCreditLimit };
