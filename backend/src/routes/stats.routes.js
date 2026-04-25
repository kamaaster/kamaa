const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getCoopDailyStats } = require('../controllers/stats.controller');

router.get('/:seasonID', auth, getCoopDailyStats);

module.exports = router;
