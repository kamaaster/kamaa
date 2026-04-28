const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { recordDelivery, getDeliveriesByBatch, getDeliveriesByFarmer, getTodayDeliveries, getBatchesByFarmer } = require('../controllers/delivery.controller');

router.get('/batch/:batchID',              auth, getDeliveriesByBatch);
router.get('/today/:batchID',              auth, getTodayDeliveries);
router.get('/farmer/:farmerID/:seasonID',  auth, getDeliveriesByFarmer);
router.get('/mybatches/:farmerID',         auth, getBatchesByFarmer);
router.post('/',                           auth, roleGuard('clerk'), recordDelivery);

module.exports = router;
