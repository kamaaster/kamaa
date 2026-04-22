'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { assignGrade, certifyBatch } = require('../controllers/grading.controller');

router.post('/grade/:id', auth, roleGuard('operator'), assignGrade);
router.post('/certify/:id', auth, roleGuard('operator'), certifyBatch);

module.exports = router;
