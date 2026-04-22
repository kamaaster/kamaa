'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { openBatch, closeBatch, recordTransport, getAllBatches, getBatchByID, getAvailableBatches } = require('../controllers/batch.controller');

router.post('/open', auth, roleGuard('clerk'), openBatch);
router.post('/:id/close', auth, roleGuard('clerk'), closeBatch);
router.post('/:id/transport', auth, roleGuard('clerk'), recordTransport);
router.get('/', auth, getAllBatches);
router.get('/available', auth, getAvailableBatches);
router.get('/:id', auth, getBatchByID);

module.exports = router;
