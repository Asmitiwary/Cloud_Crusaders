const express = require('express');
const router = express.Router();
const {
    getPendingDietitians,
    approveDietitian,
    rejectDietitian,
    getAllDietitians
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/admin/dietitians/pending
router.get('/dietitians/pending', protect, authorize('admin'), getPendingDietitians);

// @route   GET /api/admin/dietitians
router.get('/dietitians', protect, authorize('admin'), getAllDietitians);

// @route   PUT /api/admin/dietitians/:id/approve
router.put('/dietitians/:id/approve', protect, authorize('admin'), approveDietitian);

// @route   PUT /api/admin/dietitians/:id/reject
router.put('/dietitians/:id/reject', protect, authorize('admin'), rejectDietitian);

module.exports = router;
