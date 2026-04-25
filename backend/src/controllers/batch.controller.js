const { submitTx, evaluateTx } = require('../services/fabric.service');

async function openBatch(req, res, next) {
  try {
    const { seasonID } = req.body;
    const result = await submitTx(req.user.mspId, 'OpenBatch', seasonID);
    res.json(result);
  } catch (err) { next(err); }
}

async function closeBatch(req, res, next) {
  try {
    const result = await submitTx(req.user.mspId, 'CloseBatch', req.params.batchID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getBatchByID(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetBatchByID', req.params.batchID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getAllBatches(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetAllBatches', req.params.seasonID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getBatchesByFarmer(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetBatchesByFarmer', req.params.farmerID);
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { openBatch, closeBatch, getBatchByID, getAllBatches, getBatchesByFarmer };
