'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { setFloorPrice, setDeductionRates, getDeductionRates, getFloorPrice } = require('../controllers/pricing.controller');

router.post('/floor', auth, roleGuard('clerk'), setFloorPrice);
router.post('/deductions', auth, roleGuard('clerk'), setDeductionRates);
router.get('/deductions/:seasonID', auth, getDeductionRates);
router.get('/floor/:seasonID', auth, getFloorPrice);

module.exports = router;
