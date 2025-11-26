const express = require('express');
const router = express.Router();
const {
    createOrUpdatePreferences,
    getPreferences,
    getMatchedDietitians
} = require('../controllers/matchingController');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/client/preferences
router.post('/preferences', protect, authorize('client'), createOrUpdatePreferences);

// @route   GET /api/client/preferences
router.get('/preferences', protect, authorize('client'), getPreferences);

// @route   GET /api/client/match
router.get('/match', protect, authorize('client'), getMatchedDietitians);

module.exports = router;
