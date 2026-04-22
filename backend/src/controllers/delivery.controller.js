'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');
const { sendSMS, templates } = require('../services/sms.service');

async function recordDelivery(req, res, next) {
  try {
    const { deliveryID, batchID, farmerID, seasonID, kg, timestamp } = req.body;
    await submitTransaction(req.user.mspID, 'RecordDelivery',
      deliveryID, batchID, farmerID, seasonID, String(kg), timestamp);

    // Send SMS notification
    try {
      const farmer = await evaluateTransaction(req.user.mspID, 'GetFarmerByID', farmerID);
      if (farmer && farmer.phone) {
        const message = templates.deliveryRecorded(farmer.name, kg, batchID, farmer.language);
        await sendSMS(farmer.phone, message);
      }
    } catch (smsErr) {
      console.error('SMS failed:', smsErr.message);
    }

    res.json({ success: true, message: `Delivery ${deliveryID} recorded` });
  } catch (err) { next(err); }
}

async function getDeliveriesByBatch(req, res, next) {
  try {
    const deliveries = await evaluateTransaction(req.user.mspID, 'GetDeliveriesByBatch', req.params.batchID);
    res.json({ success: true, data: deliveries || [] });
  } catch (err) { next(err); }
}

async function getDeliveriesByFarmer(req, res, next) {
  try {
    const deliveries = await evaluateTransaction(req.user.mspID, 'GetDeliveriesByFarmer',
      req.params.farmerID, req.query.seasonID);
    res.json({ success: true, data: deliveries || [] });
  } catch (err) { next(err); }
}

module.exports = { recordDelivery, getDeliveriesByBatch, getDeliveriesByFarmer };
