const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { recordProcessingStage, getProcessingStages } = require('../controllers/processing.controller');

router.get('/:batchID',  auth, getProcessingStages);
router.post('/',         auth, roleGuard('operator'), recordProcessingStage);

module.exports = router;
