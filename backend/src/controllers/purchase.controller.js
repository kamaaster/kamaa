const { submitTx, evaluateTx } = require('../services/fabric.service');

async function getAvailableBatches(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetAvailableBatches', req.params.seasonID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function submitPurchaseOffer(req, res, next) {
  try {
    const { batchID, aaPrice, abPrice, cPrice } = req.body;
    const result = await submitTx(req.user.mspId, 'SubmitPurchaseOffer',
      batchID, String(aaPrice), String(abPrice), String(cPrice));
    res.json(result);
  } catch (err) { next(err); }
}

async function triggerPayment(req, res, next) {
  try {
    const result = await submitTx(req.user.mspId, 'TriggerPayment', req.params.batchID);
    res.json(result);
  } catch (err) { next(err); }
}

async function confirmDeliveryReceipt(req, res, next) {
  try {
    const result = await submitTx(req.user.mspId, 'ConfirmDeliveryReceipt', req.params.batchID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getPurchasedBatches(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetPurchasedBatches');
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { getAvailableBatches, submitPurchaseOffer, triggerPayment, confirmDeliveryReceipt, getPurchasedBatches };
