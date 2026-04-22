'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { registerFarmer, updateFarmDetails, getFarmerByID } = require('../controllers/farmer.controller');

router.post('/register', auth, roleGuard('clerk'), registerFarmer);
router.get('/:id', auth, getFarmerByID);
router.put('/:id/farm', auth, roleGuard('clerk'), updateFarmDetails);

module.exports = router;
