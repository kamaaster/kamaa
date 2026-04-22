'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { confirmBatchArrival, recordProcessingStage, getProcessingStages } = require('../controllers/processing.controller');

router.post('/arrive/:id', auth, roleGuard('operator'), confirmBatchArrival);
router.post('/stage', auth, roleGuard('operator'), recordProcessingStage);
router.get('/stages/:batchID', auth, getProcessingStages);

module.exports = router;
