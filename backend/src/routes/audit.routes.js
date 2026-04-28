const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getFarmerAuditLog, getHistoryForBatch, getHistoryForFarmer } = require('../controllers/audit.controller');

router.get('/farmer/:farmerID/:seasonID', auth, getFarmerAuditLog);
router.get('/batch/:batchID',             auth, getHistoryForBatch);
router.get('/history/:farmerID',          auth, getHistoryForFarmer);

module.exports = router;
