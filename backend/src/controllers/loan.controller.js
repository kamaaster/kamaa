'use strict';

const { submitTransaction, evaluateTransaction } = require('../services/fabric.service');
const { sendSMS, templates } = require('../services/sms.service');

async function recordLoan(req, res, next) {
  try {
    const { loanID, farmerID, seasonID, amount, timestamp } = req.body;

    try {
      await submitTransaction(req.user.mspID, 'RecordLoan',
        loanID, farmerID, seasonID, String(amount), timestamp);

      // SMS - approved
      const farmer = await evaluateTransaction(req.user.mspID, 'GetFarmerByID', farmerID);
      const creditLimit = await evaluateTransaction(req.user.mspID, 'GetFarmerCreditLimit', farmerID);
      const loans = await evaluateTransaction(req.user.mspID, 'GetFarmerLoans', farmerID, seasonID);
      const totalLoans = loans ? loans.reduce((sum, l) => sum + l.amount, 0) : 0;
      const remaining = creditLimit - totalLoans;

      if (farmer && farmer.phone) {
        const message = templates.loanApproved(farmer.name, amount, remaining, farmer.language);
        await sendSMS(farmer.phone, message);
      }

      res.json({ success: true, message: `Loan ${loanID} approved` });
    } catch (err) {
      if (err.message && err.message.includes('exceeds credit limit')) {
        // SMS - rejected
        try {
          const farmer = await evaluateTransaction(req.user.mspID, 'GetFarmerByID', farmerID);
          const creditLimit = await evaluateTransaction(req.user.mspID, 'GetFarmerCreditLimit', farmerID);
          if (farmer && farmer.phone) {
            const message = templates.loanRejected(farmer.name, amount, creditLimit, farmer.language);
            await sendSMS(farmer.phone, message);
          }
        } catch (smsErr) {
          console.error('SMS failed:', smsErr.message);
        }
      }
      next(err);
    }
  } catch (err) { next(err); }
}

async function getFarmerLoans(req, res, next) {
  try {
    const loans = await evaluateTransaction(req.user.mspID, 'GetFarmerLoans',
      req.params.farmerID, req.query.seasonID);
    res.json({ success: true, data: loans || [] });
  } catch (err) { next(err); }
}

async function getFarmerCreditLimit(req, res, next) {
  try {
    const limit = await evaluateTransaction(req.user.mspID, 'GetFarmerCreditLimit', req.params.farmerID);
    res.json({ success: true, data: { creditLimit: limit } });
  } catch (err) { next(err); }
}

async function getFarmerEarningsHistory(req, res, next) {
  try {
    const history = await evaluateTransaction(req.user.mspID, 'GetFarmerEarningsHistory', req.params.farmerID);
    res.json({ success: true, data: history || [] });
  } catch (err) { next(err); }
}

module.exports = { recordLoan, getFarmerLoans, getFarmerCreditLimit, getFarmerEarningsHistory };
