'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');

async function registerFarmer(req, res, next) {
  try {
    const { farmerID, name, location, acreage, cooperative, phone, language, memberSince } = req.body;
    await submitTransaction(req.user.mspID, 'RegisterFarmer',
      farmerID, name, location, String(acreage), cooperative, phone, language, memberSince);
    res.json({ success: true, message: `Farmer ${farmerID} registered` });
  } catch (err) { next(err); }
}

async function updateFarmDetails(req, res, next) {
  try {
    const { id } = req.params;
    const { newAcreage, expansionDate } = req.body;
    await submitTransaction(req.user.mspID, 'UpdateFarmDetails', id, String(newAcreage), expansionDate);
    res.json({ success: true, message: `Farm details updated for ${id}` });
  } catch (err) { next(err); }
}

async function getFarmerByID(req, res, next) {
  try {
    const farmer = await evaluateTransaction(req.user.mspID, 'GetFarmerByID', req.params.id);
    res.json({ success: true, data: farmer });
  } catch (err) { next(err); }
}

module.exports = { registerFarmer, updateFarmDetails, getFarmerByID };
