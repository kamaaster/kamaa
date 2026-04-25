const { submitTx } = require('../services/fabric.service');

async function assignGrade(req, res, next) {
  try {
    const { batchID, aaKg, abKg, cKg, defectKg, moisture, defectPct, certID } = req.body;
    const result = await submitTx(req.user.mspId, 'AssignGrade',
      batchID, String(aaKg), String(abKg), String(cKg),
      String(defectKg), String(moisture), String(defectPct), certID);
    res.json(result);
  } catch (err) { next(err); }
}

async function certifyBatch(req, res, next) {
  try {
    const { batchID, certID } = req.body;
    const result = await submitTx(req.user.mspId, 'CertifyBatch', batchID, certID);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { assignGrade, certifyBatch };
