'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { getFarmerEarningsStatement } = require('../controllers/settlement.controller');

router.get('/statement/:farmerID', auth, roleGuard('clerk', 'farmer'), getFarmerEarningsStatement);

module.exports = router;
