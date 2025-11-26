const Booking = require('../models/Booking');
const User = require('../models/User');
const Dietitian = require('../models/Dietitian');
const Plan = require('../models/Plan');

// @desc    Get all consultations for logged-in dietitian
// @route   GET /api/consultations/dietitian/me
// @access  Private (Dietitian only)
exports.getMyConsultations = async (req, res) => {
    try {
        const { status, booking_type, limit = 50 } = req.query;

        // Build query
        let query = { dietitian_id: req.user.id };

        if (status) {
            query.status = status;
        }

        if (booking_type) {
            query.booking_type = booking_type;
        }

        const consultations = await Booking.find(query)
            .populate('client_id', 'name email phone vegetarian_mode')
            .sort({ scheduled_date: -1, createdAt: -1 })
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            count: consultations.length,
            data: consultations
        });
    } catch (error) {
        console.error('Get consultations error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching consultations',
            error: error.message
        });
    }
};

// @desc    Get consultation details
// @route   GET /api/consultations/:id
// @access  Private (Dietitian or Client)
exports.getConsultationDetails = async (req, res) => {
    try {
        const consultation = await Booking.findById(req.params.id)
            .populate('client_id', 'name email phone vegetarian_mode')
            .populate('dietitian_id', 'name email phone');

        if (!consultation) {
            return res.status(404).json({
                success: false,
                message: 'Consultation not found'
            });
        }

        // Check authorization - must be either the dietitian or the client
        if (
            consultation.dietitian_id._id.toString() !== req.user.id &&
            consultation.client_id._id.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this consultation'
            });
        }

        // Get client preferences if user is dietitian
        let clientPreferences = null;
        if (req.user.role === 'dietitian') {
            const ClientPreference = require('../models/ClientPreference');
            clientPreferences = await ClientPreference.findOne({
                user_id: consultation.client_id._id
            });
        }

        res.status(200).json({
            success: true,
            data: {
                consultation,
                clientPreferences
            }
        });
    } catch (error) {
        console.error('Get consultation details error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching consultation details',
            error: error.message
        });
    }
};

// @desc    Accept a consultation request
// @route   POST /api/consultations/:id/accept
// @access  Private (Dietitian only)
exports.acceptConsultation = async (req, res) => {
    try {
        const consultation = await Booking.findById(req.params.id);

        if (!consultation) {
            return res.status(404).json({
                success: false,
                message: 'Consultation not found'
            });
        }

        // Check if this dietitian owns the consultation
        if (consultation.dietitian_id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to accept this consultation'
            });
        }

        // Check if already accepted or completed
        if (consultation.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Cannot accept consultation with status: ${consultation.status}`
            });
        }

        // Update status to confirmed
        consultation.status = 'confirmed';
        await consultation.save();

        res.status(200).json({
            success: true,
            message: 'Consultation accepted successfully',
            data: consultation
        });
    } catch (error) {
        console.error('Accept consultation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error accepting consultation',
            error: error.message
        });
    }
};

// @desc    Decline a consultation request
// @route   POST /api/consultations/:id/decline
// @access  Private (Dietitian only)
exports.declineConsultation = async (req, res) => {
    try {
        const { reason } = req.body;
        const consultation = await Booking.findById(req.params.id);

        if (!consultation) {
            return res.status(404).json({
                success: false,
                message: 'Consultation not found'
            });
        }

        // Check if this dietitian owns the consultation
        if (consultation.dietitian_id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to decline this consultation'
            });
        }

        // Check if already accepted or completed
        if (consultation.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Cannot decline consultation with status: ${consultation.status}`
            });
        }

        // Update status to cancelled
        consultation.status = 'cancelled';
        consultation.cancellation_reason = reason || 'Declined by dietitian';
        consultation.cancelled_by = req.user.id;
        consultation.cancelled_at = new Date();
        await consultation.save();

        // TODO: Trigger refund process if payment was made

        res.status(200).json({
            success: true,
            message: 'Consultation declined successfully',
            data: consultation
        });
    } catch (error) {
        console.error('Decline consultation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error declining consultation',
            error: error.message
        });
    }
};

// @desc    Upload diet plan for consultation
// @route   POST /api/consultations/:id/plan
// @access  Private (Dietitian only)
exports.uploadPlan = async (req, res) => {
    try {
        const consultation = await Booking.findById(req.params.id);

        if (!consultation) {
            return res.status(404).json({
                success: false,
                message: 'Consultation not found'
            });
        }

        // Check if this dietitian owns the consultation
        if (consultation.dietitian_id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload plan for this consultation'
            });
        }

        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        // Update consultation with plan PDF
        consultation.plan_pdf = {
            filename: req.file.filename,
            path: req.file.path,
            uploadedAt: new Date()
        };

        await consultation.save();

        res.status(200).json({
            success: true,
            message: 'Plan uploaded successfully',
            data: consultation.plan_pdf
        });
    } catch (error) {
        console.error('Upload plan error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading plan',
            error: error.message
        });
    }
};

// @desc    Get dietitian analytics
// @route   GET /api/consultations/dietitian/analytics
// @access  Private (Dietitian only)
exports.getAnalytics = async (req, res) => {
    try {
        const dietitianId = req.user.id;

        // Get all consultations for this dietitian
        const allConsultations = await Booking.find({ dietitian_id: dietitianId });

        // Total consultations
        const totalConsultations = allConsultations.length;

        // Consultations by status
        const pending = allConsultations.filter(c => c.status === 'pending').length;
        const confirmed = allConsultations.filter(c => c.status === 'confirmed').length;
        const completed = allConsultations.filter(c => c.status === 'completed').length;
        const cancelled = allConsultations.filter(c => c.status === 'cancelled').length;

        // Total earnings (only from completed consultations with paid status)
        const totalEarnings = allConsultations
            .filter(c => c.status === 'completed' && c.payment_status === 'paid')
            .reduce((sum, c) => sum + c.amount, 0);

        // Monthly earnings (current month)
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlyEarnings = allConsultations
            .filter(c => {
                const consultationDate = new Date(c.createdAt);
                return (
                    c.status === 'completed' &&
                    c.payment_status === 'paid' &&
                    consultationDate.getMonth() === currentMonth &&
                    consultationDate.getFullYear() === currentYear
                );
            })
            .reduce((sum, c) => sum + c.amount, 0);

        // Unique clients
        const uniqueClientIds = [...new Set(allConsultations.map(c => c.client_id.toString()))];
        const totalClients = uniqueClientIds.length;

        // Get dietitian profile for rating
        const dietitian = await Dietitian.findOne({ user_id: dietitianId });
        const averageRating = dietitian?.rating?.average || 0;

        // Recent consultations (last 5)
        const recentConsultations = await Booking.find({ dietitian_id: dietitianId })
            .populate('client_id', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            data: {
                totalConsultations,
                totalClients,
                totalEarnings,
                monthlyEarnings,
                averageRating,
                consultationsByStatus: {
                    pending,
                    confirmed,
                    completed,
                    cancelled
                },
                recentConsultations
            }
        });
    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching analytics',
            error: error.message
        });
    }
};

// @desc    Update dietitian notes for consultation
// @route   PUT /api/consultations/:id/notes
// @access  Private (Dietitian only)
exports.updateNotes = async (req, res) => {
    try {
        const { dietitian_notes } = req.body;
        const consultation = await Booking.findById(req.params.id);

        if (!consultation) {
            return res.status(404).json({
                success: false,
                message: 'Consultation not found'
            });
        }

        // Check if this dietitian owns the consultation
        if (consultation.dietitian_id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update notes for this consultation'
            });
        }

        consultation.dietitian_notes = dietitian_notes;
        await consultation.save();

        res.status(200).json({
            success: true,
            message: 'Notes updated successfully',
            data: consultation
        });
    } catch (error) {
        console.error('Update notes error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating notes',
            error: error.message
        });
    }
};
