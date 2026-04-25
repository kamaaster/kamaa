const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { recordLoan, getFarmerLoans, getFarmerCreditLimit } = require('../controllers/loan.controller');

router.get('/:farmerID/:seasonID',  auth, getFarmerLoans);
router.get('/limit/:farmerID',      auth, getFarmerCreditLimit);
router.post('/',                    auth, roleGuard('clerk'), recordLoan);

module.exports = router;
