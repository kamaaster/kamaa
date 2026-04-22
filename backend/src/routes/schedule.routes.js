'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { postCollectionSchedule, getCollectionSchedule, getAllSchedules } = require('../controllers/schedule.controller');

router.post('/', auth, roleGuard('clerk'), postCollectionSchedule);
router.get('/', auth, getAllSchedules);
router.get('/:id', auth, getCollectionSchedule);

module.exports = router;
