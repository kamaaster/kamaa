const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { postSchedule, getAllSchedules } = require('../controllers/schedule.controller');

router.get('/:seasonID',  auth, getAllSchedules);
router.post('/',          auth, roleGuard('clerk'), postSchedule);

module.exports = router;
