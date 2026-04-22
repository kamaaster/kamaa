'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');

async function openBatch(req, res, next) {
  try {
    const { batchID, seasonID, location } = req.body;
    await submitTransaction(req.user.mspID, 'OpenBatch', batchID, seasonID, location);
    res.json({ success: true, message: `Batch ${batchID} opened` });
  } catch (err) { next(err); }
}

async function closeBatch(req, res, next) {
  try {
    await submitTransaction(req.user.mspID, 'CloseBatch', req.params.id);
    res.json({ success: true, message: `Batch ${req.params.id} closed` });
  } catch (err) { next(err); }
}

async function recordTransport(req, res, next) {
  try {
    const { id } = req.params;
    const { truckReg, departureKg, departureDate } = req.body;
    await submitTransaction(req.user.mspID, 'RecordTransport',
      id, truckReg, String(departureKg), departureDate);
    res.json({ success: true, message: `Transport recorded for batch ${id}` });
  } catch (err) { next(err); }
}

async function getAllBatches(req, res, next) {
  try {
    const batches = await evaluateTransaction(req.user.mspID, 'GetAllBatches', req.query.seasonID);
    res.json({ success: true, data: batches || [] });
  } catch (err) { next(err); }
}

async function getBatchByID(req, res, next) {
  try {
    const batch = await evaluateTransaction(req.user.mspID, 'GetBatchByID', req.params.id);
    res.json({ success: true, data: batch });
  } catch (err) { next(err); }
}

async function getAvailableBatches(req, res, next) {
  try {
    const batches = await evaluateTransaction(req.user.mspID, 'GetAvailableBatches', req.query.seasonID);
    res.json({ success: true, data: batches || [] });
  } catch (err) { next(err); }
}

module.exports = { openBatch, closeBatch, recordTransport, getAllBatches, getBatchByID, getAvailableBatches };
