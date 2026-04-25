const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { startSeason, closeSeason, getAllSeasons, getSeasonByID } = require('../controllers/season.controller');

router.get('/',           auth, getAllSeasons);
router.get('/:seasonID',  auth, getSeasonByID);
router.post('/start',     auth, roleGuard('clerk'), startSeason);
router.post('/close',     auth, roleGuard('clerk'), closeSeason);

module.exports = router;
