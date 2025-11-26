const express = require('express');
const router = express.Router();
const {
    createBooking,
    verifyPayment,
    uploadPlan,
    getBooking,
    cancelBooking,
    getMyBookings
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');
const { uploadPlan: uploadPlanMiddleware } = require('../middleware/upload');

// @route   POST /api/booking/create
router.post('/create', protect, authorize('client'), createBooking);

// @route   POST /api/booking/verify-payment
router.post('/verify-payment', protect, verifyPayment);

// @route   GET /api/booking/my-bookings (MUST be before /:id)
router.get('/my-bookings', protect, getMyBookings);

// @route   POST /api/booking/:id/upload-plan
router.post('/:id/upload-plan', protect, authorize('dietitian'), uploadPlanMiddleware, uploadPlan);

// @route   GET /api/booking/:id
router.get('/:id', protect, getBooking);

// @route   PUT /api/booking/:id/cancel
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;
