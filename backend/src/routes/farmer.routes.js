const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { registerFarmer, getFarmerByID, getAllFarmers } = require('../controllers/farmer.controller');

router.get('/',              auth, getAllFarmers);
router.get('/:farmerID',     auth, getFarmerByID);
router.post('/register',     auth, roleGuard('clerk'), registerFarmer);

module.exports = router;
