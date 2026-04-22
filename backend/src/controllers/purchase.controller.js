'use strict';

const { submitTransaction } = require('../services/fabric.service');

async function submitPurchaseOffer(req, res, next) {
  try {
    const { offerID, batchID, seasonID, pricePerKg } = req.body;
    await submitTransaction(req.user.mspID, 'SubmitPurchaseOffer',
      offerID, batchID, seasonID, String(pricePerKg));
    res.json({ success: true, message: `Offer ${offerID} submitted` });
  } catch (err) { next(err); }
}

async function triggerPayment(req, res, next) {
  try {
    const { batchID, seasonID, totalPayment } = req.body;
    await submitTransaction(req.user.mspID, 'TriggerPayment',
      batchID, seasonID, String(totalPayment));
    res.json({ success: true, message: `Payment triggered for batch ${batchID}` });
  } catch (err) { next(err); }
}

async function confirmDeliveryReceipt(req, res, next) {
  try {
    await submitTransaction(req.user.mspID, 'ConfirmDeliveryReceipt', req.params.batchID);
    res.json({ success: true, message: `Delivery receipt confirmed for batch ${req.params.batchID}` });
  } catch (err) { next(err); }
}

module.exports = { submitPurchaseOffer, triggerPayment, confirmDeliveryReceipt };
