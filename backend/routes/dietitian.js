const express = require('express');
const router = express.Router();
const {
    createOrUpdateProfile,
    uploadCertificates,
    getDietitianProfile,
    searchDietitians,
    getMyProfile,
    updateAvailability,
    updatePricing,
    getMyClients
} = require('../controllers/dietitianController');
const { protect, authorize } = require('../middleware/auth');
const { uploadCertificate } = require('../middleware/upload');

// @route   POST /api/dietitian/profile
router.post('/profile', protect, authorize('dietitian'), createOrUpdateProfile);

// @route   POST /api/dietitian/certificates
router.post('/certificates', protect, authorize('dietitian'), uploadCertificate, uploadCertificates);

// @route   GET /api/dietitian/me
router.get('/me', protect, authorize('dietitian'), getMyProfile);

// @route   PUT /api/dietitian/me/availability
router.put('/me/availability', protect, authorize('dietitian'), updateAvailability);

// @route   PUT /api/dietitian/me/pricing
router.put('/me/pricing', protect, authorize('dietitian'), updatePricing);

// @route   GET /api/dietitian/me/clients
router.get('/me/clients', protect, authorize('dietitian'), getMyClients);

// @route   GET /api/dietitian/profile/:id
router.get('/profile/:id', getDietitianProfile);

// @route   GET /api/dietitian/search
router.get('/search', searchDietitians);

module.exports = router;
