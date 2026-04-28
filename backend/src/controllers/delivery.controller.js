const { submitTx, evaluateTx } = require('../services/fabric.service');
const { sendSMS } = require('../services/sms.service');

async function recordDelivery(req, res, next) {
  try {
    const { batchID, farmerID, kg } = req.body;
    const result = await submitTx(req.user.mspId, 'RecordDelivery', batchID, farmerID, String(kg));
    try {
      const farmer = await evaluateTx(req.user.mspId, 'GetFarmerByID', farmerID);
      if (farmer && farmer.phone) {
        await sendSMS(farmer.phone,
          `Kirinyaga Coop: Delivery recorded. Batch ${batchID}, ${kg}kg. Thank you ${farmer.name}.`);
      }
    } catch (smsErr) { console.error('SMS error:', smsErr.message); }
    res.json(result);
  } catch (err) { next(err); }
}

async function getDeliveriesByBatch(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetDeliveriesByBatch', req.params.batchID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getDeliveriesByFarmer(req, res, next) {
  try {
    const { farmerID, seasonID } = req.params;
    const result = await evaluateTx(req.user.mspId, 'GetDeliveriesByFarmer', farmerID, seasonID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getTodayDeliveries(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetTodayDeliveries', req.params.batchID);
    res.json(result || []);
  } catch (err) { next(err); }
}

async function getBatchesByFarmer(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetBatchesByFarmer', req.params.farmerID);
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { recordDelivery, getDeliveriesByBatch, getDeliveriesByFarmer, getTodayDeliveries, getBatchesByFarmer };
