'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { submitPurchaseOffer, triggerPayment, confirmDeliveryReceipt } = require('../controllers/purchase.controller');

router.post('/offer', auth, roleGuard('agent'), submitPurchaseOffer);
router.post('/payment', auth, roleGuard('agent'), triggerPayment);
router.post('/confirm/:batchID', auth, roleGuard('agent'), confirmDeliveryReceipt);

module.exports = router;
