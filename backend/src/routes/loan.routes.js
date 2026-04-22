'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { recordLoan, getFarmerLoans, getFarmerCreditLimit, getFarmerEarningsHistory } = require('../controllers/loan.controller');

router.post('/', auth, roleGuard('clerk'), recordLoan);
router.get('/farmer/:farmerID', auth, roleGuard('clerk', 'farmer'), getFarmerLoans);
router.get('/credit/:farmerID', auth, roleGuard('clerk', 'farmer'), getFarmerCreditLimit);
router.get('/history/:farmerID', auth, roleGuard('clerk', 'farmer'), getFarmerEarningsHistory);

module.exports = router;
