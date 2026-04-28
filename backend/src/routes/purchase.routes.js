const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { getAvailableBatches, submitPurchaseOffer, triggerPayment, confirmDeliveryReceipt, getPurchasedBatches } = require('../controllers/purchase.controller');

router.get('/available/:seasonID', auth, roleGuard('agent'),           getAvailableBatches);
router.get('/history',             auth, roleGuard('agent', 'clerk'),  getPurchasedBatches);
router.post('/offer',              auth, roleGuard('agent'),           submitPurchaseOffer);
router.post('/payment/:batchID',   auth, roleGuard('agent'),           triggerPayment);
router.post('/confirm/:batchID',   auth, roleGuard('agent'),           confirmDeliveryReceipt);

module.exports = router;
