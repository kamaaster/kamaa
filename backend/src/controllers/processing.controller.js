const { submitTx, evaluateTx } = require('../services/fabric.service');

async function recordProcessingStage(req, res, next) {
  try {
    const { batchID, stage, inputKg, outputKg, aaKg = 0, abKg = 0, cKg = 0, defectKg = 0 } = req.body;
    const result = await submitTx(req.user.mspId, 'RecordProcessingStage',
      batchID, stage, String(inputKg), String(outputKg),
      String(aaKg), String(abKg), String(cKg), String(defectKg));
    res.json(result);
  } catch (err) { next(err); }
}

async function getProcessingStages(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetProcessingStages', req.params.batchID);
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { recordProcessingStage, getProcessingStages };
