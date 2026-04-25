const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { openBatch, closeBatch, getBatchByID, getAllBatches, getBatchesByFarmer } = require('../controllers/batch.controller');

router.get('/season/:seasonID',      auth, getAllBatches);
router.get('/farmer/:farmerID',      auth, getBatchesByFarmer);
router.get('/:batchID',              auth, getBatchByID);
router.post('/open',                 auth, roleGuard('clerk'), openBatch);
router.post('/close/:batchID',       auth, roleGuard('clerk'), closeBatch);

module.exports = router;
