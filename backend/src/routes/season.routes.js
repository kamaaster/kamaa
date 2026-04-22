'use strict';
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { startSeason, closeSeason, getAllSeasons, getSeasonByID } = require('../controllers/season.controller');

router.post('/start', auth, roleGuard('clerk'), startSeason);
router.post('/:id/close', auth, roleGuard('clerk'), closeSeason);
router.get('/', auth, getAllSeasons);
router.get('/:id', auth, getSeasonByID);

module.exports = router;
