const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { assignGrade, certifyBatch } = require('../controllers/grading.controller');

router.post('/assign',   auth, roleGuard('operator'), assignGrade);
router.post('/certify',  auth, roleGuard('operator'), certifyBatch);

module.exports = router;
