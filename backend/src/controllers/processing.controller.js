'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');

async function confirmBatchArrival(req, res, next) {
  try {
    const { id } = req.params;
    const { arrivalKg, timestamp } = req.body;
    await submitTransaction(req.user.mspID, 'ConfirmBatchArrival', id, String(arrivalKg), timestamp);
    res.json({ success: true, message: `Batch ${id} arrival confirmed` });
  } catch (err) { next(err); }
}

async function recordProcessingStage(req, res, next) {
  try {
    const { stageID, batchID, stage, inputKg, outputKg, timestamp } = req.body;
    await submitTransaction(req.user.mspID, 'RecordProcessingStage',
      stageID, batchID, stage, String(inputKg), String(outputKg), timestamp);
    res.json({ success: true, message: `Processing stage ${stage} recorded for batch ${batchID}` });
  } catch (err) { next(err); }
}

async function getProcessingStages(req, res, next) {
  try {
    const stages = await evaluateTransaction(req.user.mspID, 'GetProcessingStages', req.params.batchID);
    res.json({ success: true, data: stages || [] });
  } catch (err) { next(err); }
}

module.exports = { confirmBatchArrival, recordProcessingStage, getProcessingStages };
