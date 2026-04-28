const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getCoopDailyStats, getMonthlyStats, getPurchasedBatches } = require('../controllers/stats.controller');

router.get('/daily/:seasonID',   auth, getCoopDailyStats);
router.get('/monthly/:seasonID', auth, getMonthlyStats);
router.get('/purchased',         auth, getPurchasedBatches);

module.exports = router;
