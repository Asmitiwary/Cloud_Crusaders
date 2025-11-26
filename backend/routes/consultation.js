const express = require('express');
const router = express.Router();
const {
    getMyConsultations,
    getConsultationDetails,
    acceptConsultation,
    declineConsultation,
    uploadPlan,
    getAnalytics,
    updateNotes
} = require('../controllers/consultationController');
const { protect, authorize } = require('../middleware/auth');
const { uploadPlan: uploadPlanMiddleware } = require('../middleware/upload');

// @route   GET /api/consultations/dietitian/me
// @desc    Get all consultations for logged-in dietitian
// @access  Private (Dietitian only)
router.get('/dietitian/me', protect, authorize('dietitian'), getMyConsultations);

// @route   GET /api/consultations/dietitian/analytics
// @desc    Get analytics for logged-in dietitian
// @access  Private (Dietitian only)
router.get('/dietitian/analytics', protect, authorize('dietitian'), getAnalytics);

// @route   GET /api/consultations/:id
// @desc    Get consultation details
// @access  Private (Dietitian or Client)
router.get('/:id', protect, getConsultationDetails);

// @route   POST /api/consultations/:id/accept
// @desc    Accept a consultation request
// @access  Private (Dietitian only)
router.post('/:id/accept', protect, authorize('dietitian'), acceptConsultation);

// @route   POST /api/consultations/:id/decline
// @desc    Decline a consultation request
// @access  Private (Dietitian only)
router.post('/:id/decline', protect, authorize('dietitian'), declineConsultation);

// @route   POST /api/consultations/:id/plan
// @desc    Upload diet plan PDF
// @access  Private (Dietitian only)
router.post('/:id/plan', protect, authorize('dietitian'), uploadPlanMiddleware, uploadPlan);

// @route   PUT /api/consultations/:id/notes
// @desc    Update dietitian notes
// @access  Private (Dietitian only)
router.put('/:id/notes', protect, authorize('dietitian'), updateNotes);

module.exports = router;
