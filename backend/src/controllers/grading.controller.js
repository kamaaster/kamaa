'use strict';

const { submitTransaction } = require('../services/fabric.service');
const { sendSMS, templates } = require('../services/sms.service');
const { evaluateTransaction } = require('../services/fabric.service');

async function assignGrade(req, res, next) {
  try {
    const { id } = req.params;
    const { grade, moisture, defects } = req.body;
    await submitTransaction(req.user.mspID, 'AssignGrade', id, grade, String(moisture), String(defects));
    res.json({ success: true, message: `Grade ${grade} assigned to batch ${id}` });
  } catch (err) { next(err); }
}

async function certifyBatch(req, res, next) {
  try {
    const { id } = req.params;
    const { certID } = req.body;
    await submitTransaction(req.user.mspID, 'CertifyBatch', id, certID);

    // Notify farmers
    try {
      const batch = await evaluateTransaction(req.user.mspID, 'GetBatchByID', id);
      const deliveries = await evaluateTransaction(req.user.mspID, 'GetDeliveriesByBatch', id);
      if (deliveries && deliveries.length > 0) {
        const farmerIDs = [...new Set(deliveries.map(d => d.farmerID))];
        for (const farmerID of farmerIDs) {
          const farmer = await evaluateTransaction(req.user.mspID, 'GetFarmerByID', farmerID);
          if (farmer && farmer.phone) {
            const message = templates.batchCertified(farmer.name, id, batch.grade, farmer.language);
            await sendSMS(farmer.phone, message);
          }
        }
      }
    } catch (smsErr) {
      console.error('SMS failed:', smsErr.message);
    }

    res.json({ success: true, message: `Batch ${id} certified with ${certID}` });
  } catch (err) { next(err); }
}

module.exports = { assignGrade, certifyBatch };
