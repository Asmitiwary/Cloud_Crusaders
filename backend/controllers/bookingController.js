const Booking = require('../models/Booking');
const Dietitian = require('../models/Dietitian');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @desc    Create booking and Stripe checkout session
// @route   POST /api/booking/create
// @access  Private (Client only)
exports.createBooking = async (req, res) => {
    try {
        const { dietitian_id, booking_type, scheduled_date, scheduled_time, notes } = req.body;

        // Get dietitian details
        const dietitian = await Dietitian.findOne({ user_id: dietitian_id });

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Dietitian not found'
            });
        }

        if (dietitian.approval_status !== 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Dietitian is not approved yet'
            });
        }

        // Determine amount based on booking type
        const amount = booking_type === 'follow_up'
            ? dietitian.fees.follow_up
            : dietitian.fees.consultation;

        // Create booking
        const booking = await Booking.create({
            client_id: req.user.id,
            dietitian_id,
            booking_type,
            amount,
            scheduled_date,
            scheduled_time,
            notes,
            status: 'pending',
            payment_status: 'pending'
        });

        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'inr',
                        product_data: {
                            name: `${booking_type === 'follow_up' ? 'Follow-up' : 'Consultation'} with Dietitian`,
                            description: `Booking ID: ${booking._id}`
                        },
                        unit_amount: amount * 100 // Convert to paise
                    },
                    quantity: 1
                }
            ],
            mode: 'payment',
            success_url: `${process.env.FRONTEND_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}&booking_id=${booking._id}`,
            cancel_url: `${process.env.FRONTEND_URL}/booking/cancel?booking_id=${booking._id}`,
            metadata: {
                booking_id: booking._id.toString()
            }
        });

        // Update booking with session ID
        booking.stripe_session_id = session.id;
        await booking.save();

        res.status(201).json({
            success: true,
            booking,
            checkoutUrl: session.url,
            sessionId: session.id
        });
    } catch (error) {
        console.error('Booking creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating booking',
            error: error.message
        });
    }
};

// @desc    Verify payment and update booking
// @route   POST /api/booking/verify-payment
// @access  Private
exports.verifyPayment = async (req, res) => {
    try {
        const { session_id, booking_id } = req.body;

        // Retrieve session from Stripe
        const session = await stripe.checkout.sessions.retrieve(session_id);

        if (session.payment_status === 'paid') {
            const booking = await Booking.findById(booking_id);

            if (!booking) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            booking.payment_status = 'paid';
            booking.status = 'confirmed';
            booking.stripe_payment_intent = session.payment_intent;
            await booking.save();

            res.status(200).json({
                success: true,
                message: 'Payment verified successfully',
                booking
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Payment not completed'
            });
        }
    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Error verifying payment',
            error: error.message
        });
    }
};

// @desc    Upload diet plan PDF
// @route   POST /api/booking/:id/upload-plan
// @access  Private (Dietitian only)
exports.uploadPlan = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Verify dietitian owns this booking
        if (booking.dietitian_id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload plan for this booking'
            });
        }

        booking.plan_pdf = {
            filename: req.file.filename,
            path: req.file.path,
            uploadedAt: new Date()
        };

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Plan uploaded successfully',
            booking
        });
    } catch (error) {
        console.error('Plan upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading plan',
            error: error.message
        });
    }
};

// @desc    Get booking details
// @route   GET /api/booking/:id
// @access  Private
exports.getBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('client_id', 'name email phone')
            .populate('dietitian_id', 'name email phone');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check authorization
        if (booking.client_id._id.toString() !== req.user.id &&
            booking.dietitian_id._id.toString() !== req.user.id &&
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this booking'
            });
        }

        res.status(200).json({
            success: true,
            data: booking
        });
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching booking',
            error: error.message
        });
    }
};

// @desc    Cancel booking
// @route   PUT /api/booking/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check authorization
        if (booking.client_id.toString() !== req.user.id &&
            booking.dietitian_id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this booking'
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled'
            });
        }

        booking.status = 'cancelled';
        booking.cancelled_by = req.user.id;
        booking.cancelled_at = new Date();
        booking.cancellation_reason = req.body.reason || 'No reason provided';

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            booking
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error cancelling booking',
            error: error.message
        });
    }
};

// @desc    Get user bookings
// @route   GET /api/booking/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
    try {
        let query = {};

        if (req.user.role === 'client') {
            query.client_id = req.user.id;
        } else if (req.user.role === 'dietitian') {
            query.dietitian_id = req.user.id;
        }

        const bookings = await Booking.find(query)
            .populate('client_id', 'name email phone')
            .populate('dietitian_id', 'name email phone')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: error.message
        });
    }
};
