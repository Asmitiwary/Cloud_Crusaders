const Dietitian = require('../models/Dietitian');
const User = require('../models/User');

// @desc    Create/Update dietitian profile
// @route   POST /api/dietitian/profile
// @access  Private (Dietitian only)
exports.createOrUpdateProfile = async (req, res) => {
    try {
        const {
            bio,
            specialization,
            veg_only,
            fees,
            availability,
            years_experience,
            languages
        } = req.body;

        const profileData = {
            user_id: req.user.id,
            bio,
            specialization,
            veg_only,
            fees,
            availability,
            years_experience,
            languages
        };

        // Check if profile exists
        let dietitian = await Dietitian.findOne({ user_id: req.user.id });

        if (dietitian) {
            // Update existing profile
            dietitian = await Dietitian.findOneAndUpdate(
                { user_id: req.user.id },
                profileData,
                { new: true, runValidators: true }
            );
        } else {
            // Create new profile
            dietitian = await Dietitian.create(profileData);
        }

        res.status(200).json({
            success: true,
            data: dietitian
        });
    } catch (error) {
        console.error('Profile creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating/updating profile',
            error: error.message
        });
    }
};

// @desc    Upload certificates
// @route   POST /api/dietitian/certificates
// @access  Private (Dietitian only)
exports.uploadCertificates = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        const certificates = req.files.map(file => ({
            filename: file.filename,
            path: file.path,
            uploadedAt: new Date()
        }));

        const dietitian = await Dietitian.findOne({ user_id: req.user.id });

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Dietitian profile not found. Please create profile first.'
            });
        }

        // Add certificates to existing array
        dietitian.certificates.push(...certificates);
        await dietitian.save();

        res.status(200).json({
            success: true,
            message: 'Certificates uploaded successfully',
            certificates: dietitian.certificates
        });
    } catch (error) {
        console.error('Certificate upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading certificates',
            error: error.message
        });
    }
};

// @desc    Get dietitian profile
// @route   GET /api/dietitian/profile/:id
// @access  Public
exports.getDietitianProfile = async (req, res) => {
    try {
        const dietitian = await Dietitian.findOne({ user_id: req.params.id })
            .populate('user_id', 'name email phone vegetarian_mode');

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Dietitian not found'
            });
        }

        res.status(200).json({
            success: true,
            data: dietitian
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
};

// @desc    Search dietitians with filters
// @route   GET /api/dietitian/search
// @access  Public
exports.searchDietitians = async (req, res) => {
    try {
        const {
            specialization,
            veg_only,
            min_fee,
            max_fee,
            language,
            min_rating
        } = req.query;

        // Build query
        let query = { approval_status: 'approved' };

        if (specialization) {
            query.specialization = { $in: [specialization] };
        }

        if (veg_only === 'true') {
            query.veg_only = true;
        }

        if (min_fee || max_fee) {
            query['fees.consultation'] = {};
            if (min_fee) query['fees.consultation'].$gte = parseFloat(min_fee);
            if (max_fee) query['fees.consultation'].$lte = parseFloat(max_fee);
        }

        if (language) {
            query.languages = { $in: [language] };
        }

        if (min_rating) {
            query['rating.average'] = { $gte: parseFloat(min_rating) };
        }

        const dietitians = await Dietitian.find(query)
            .populate('user_id', 'name email vegetarian_mode')
            .sort({ 'rating.average': -1, total_clients: -1 });

        res.status(200).json({
            success: true,
            count: dietitians.length,
            data: dietitians
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching dietitians',
            error: error.message
        });
    }
};

// @desc    Get my dietitian profile
// @route   GET /api/dietitian/me
// @access  Private (Dietitian only)
exports.getMyProfile = async (req, res) => {
    try {
        const dietitian = await Dietitian.findOne({ user_id: req.user.id })
            .populate('user_id', 'name email phone vegetarian_mode');

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        res.status(200).json({
            success: true,
            data: dietitian
        });
    } catch (error) {
        console.error('Get my profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
};

// @desc    Update availability
// @route   PUT /api/dietitian/me/availability
// @access  Private (Dietitian only)
exports.updateAvailability = async (req, res) => {
    try {
        const { days, time_slots } = req.body;

        const dietitian = await Dietitian.findOne({ user_id: req.user.id });

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Dietitian profile not found'
            });
        }

        dietitian.availability = {
            days: days || dietitian.availability.days,
            time_slots: time_slots || dietitian.availability.time_slots
        };

        await dietitian.save();

        res.status(200).json({
            success: true,
            message: 'Availability updated successfully',
            data: dietitian.availability
        });
    } catch (error) {
        console.error('Update availability error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating availability',
            error: error.message
        });
    }
};

// @desc    Update pricing
// @route   PUT /api/dietitian/me/pricing
// @access  Private (Dietitian only)
exports.updatePricing = async (req, res) => {
    try {
        const { consultation, follow_up } = req.body;

        const dietitian = await Dietitian.findOne({ user_id: req.user.id });

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Dietitian profile not found'
            });
        }

        if (consultation !== undefined) {
            dietitian.fees.consultation = consultation;
        }

        if (follow_up !== undefined) {
            dietitian.fees.follow_up = follow_up;
        }

        await dietitian.save();

        res.status(200).json({
            success: true,
            message: 'Pricing updated successfully',
            data: dietitian.fees
        });
    } catch (error) {
        console.error('Update pricing error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating pricing',
            error: error.message
        });
    }
};

// @desc    Get my clients
// @route   GET /api/dietitian/me/clients
// @access  Private (Dietitian only)
exports.getMyClients = async (req, res) => {
    try {
        const Booking = require('../models/Booking');

        // Get all consultations for this dietitian
        const consultations = await Booking.find({
            dietitian_id: req.user.id,
            status: { $in: ['confirmed', 'completed'] }
        })
            .populate('client_id', 'name email phone vegetarian_mode')
            .sort({ createdAt: -1 });

        // Group by client and get stats
        const clientsMap = new Map();

        consultations.forEach(consultation => {
            const clientId = consultation.client_id._id.toString();

            if (!clientsMap.has(clientId)) {
                clientsMap.set(clientId, {
                    client: consultation.client_id,
                    totalConsultations: 0,
                    lastConsultationDate: consultation.scheduled_date || consultation.createdAt,
                    firstConsultationDate: consultation.scheduled_date || consultation.createdAt
                });
            }

            const clientData = clientsMap.get(clientId);
            clientData.totalConsultations++;

            // Update last consultation date if this one is more recent
            const currentDate = consultation.scheduled_date || consultation.createdAt;
            if (new Date(currentDate) > new Date(clientData.lastConsultationDate)) {
                clientData.lastConsultationDate = currentDate;
            }

            // Update first consultation date if this one is earlier
            if (new Date(currentDate) < new Date(clientData.firstConsultationDate)) {
                clientData.firstConsultationDate = currentDate;
            }
        });

        // Convert map to array
        const clients = Array.from(clientsMap.values());

        res.status(200).json({
            success: true,
            count: clients.length,
            data: clients
        });
    } catch (error) {
        console.error('Get clients error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching clients',
            error: error.message
        });
    }
};

