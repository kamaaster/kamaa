'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getCoopDailyStats, getFarmerAuditTrail } = require('../controllers/stats.controller');

router.get('/daily', auth, getCoopDailyStats);
router.get('/farmer/:farmerID/trail', auth, getFarmerAuditTrail);

module.exports = router;
