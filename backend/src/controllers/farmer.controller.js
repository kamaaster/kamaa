const { submitTx, evaluateTx } = require('../services/fabric.service');

async function registerFarmer(req, res, next) {
  try {
    const { name, phone, location, memberSince } = req.body;
    const result = await submitTx(req.user.mspId, 'RegisterFarmer', name, phone, location, memberSince);
    res.json(result);
  } catch (err) { next(err); }
}

async function getFarmerByID(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetFarmerByID', req.params.farmerID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getAllFarmers(req, res, next) {
  try {
    const result = await evaluateTx(req.user.mspId, 'GetAllFarmers');
    res.json(result || []);
  } catch (err) { next(err); }
}

module.exports = { registerFarmer, getFarmerByID, getAllFarmers };
