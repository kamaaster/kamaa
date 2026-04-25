const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getEarningsStatement, getEarningsHistory } = require('../controllers/settlement.controller');

router.get('/:farmerID/:seasonID',  auth, getEarningsStatement);
router.get('/history/:farmerID',    auth, getEarningsHistory);

module.exports = router;
