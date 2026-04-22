'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { recordDelivery, getDeliveriesByBatch, getDeliveriesByFarmer } = require('../controllers/delivery.controller');

router.post('/', auth, roleGuard('clerk'), recordDelivery);
router.get('/batch/:batchID', auth, getDeliveriesByBatch);
router.get('/farmer/:farmerID', auth, getDeliveriesByFarmer);

module.exports = router;
