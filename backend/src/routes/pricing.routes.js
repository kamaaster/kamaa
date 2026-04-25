const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { setFloorPrice, setDeductionRates, getFloorPrice, getDeductionRates } = require('../controllers/pricing.controller');

router.get('/floor/:seasonID',      auth, getFloorPrice);
router.get('/deductions/:seasonID', auth, getDeductionRates);
router.post('/floor',               auth, roleGuard('clerk'), setFloorPrice);
router.post('/deductions',          auth, roleGuard('clerk'), setDeductionRates);

module.exports = router;
