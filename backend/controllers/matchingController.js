const ClientPreference = require('../models/ClientPreference');
const Dietitian = require('../models/Dietitian');
const User = require('../models/User');

// @desc    Create/Update client preferences
// @route   POST /api/client/preferences
// @access  Private (Client only)
exports.createOrUpdatePreferences = async (req, res) => {
    try {
        const preferenceData = {
            user_id: req.user.id,
            ...req.body
        };

        let preferences = await ClientPreference.findOne({ user_id: req.user.id });

        if (preferences) {
            preferences = await ClientPreference.findOneAndUpdate(
                { user_id: req.user.id },
                preferenceData,
                { new: true, runValidators: true }
            );
        } else {
            preferences = await ClientPreference.create(preferenceData);
        }

        res.status(200).json({
            success: true,
            data: preferences
        });
    } catch (error) {
        console.error('Preferences error:', error);
        res.status(500).json({
            success: false,
            message: 'Error saving preferences',
            error: error.message
        });
    }
};

// @desc    Get client preferences
// @route   GET /api/client/preferences
// @access  Private (Client only)
exports.getPreferences = async (req, res) => {
    try {
        const preferences = await ClientPreference.findOne({ user_id: req.user.id });

        if (!preferences) {
            return res.status(404).json({
                success: false,
                message: 'Preferences not found'
            });
        }

        res.status(200).json({
            success: true,
            data: preferences
        });
    } catch (error) {
        console.error('Get preferences error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching preferences',
            error: error.message
        });
    }
};

// @desc    Get matched dietitians based on client preferences
// @route   GET /api/client/match
// @access  Private (Client only)
exports.getMatchedDietitians = async (req, res) => {
    try {
        // Get client preferences
        const preferences = await ClientPreference.findOne({ user_id: req.user.id });
        const user = await User.findById(req.user.id);

        if (!preferences) {
            return res.status(400).json({
                success: false,
                message: 'Please complete your preferences first'
            });
        }

        // Get all approved dietitians
        let query = { approval_status: 'approved' };

        // Filter by vegetarian mode if client has it enabled
        if (user.vegetarian_mode) {
            query.veg_only = true;
        }

        const dietitians = await Dietitian.find(query)
            .populate('user_id', 'name email vegetarian_mode');

        // Calculate match scores
        const scoredDietitians = dietitians.map(dietitian => {
            let score = 0;
            let breakdown = {};

            // 1. Specialization match (40%)
            const specializationMatch = preferences.goals.some(goal =>
                dietitian.specialization.includes(goal)
            );
            const specializationScore = specializationMatch ? 40 : 0;
            score += specializationScore;
            breakdown.specialization = specializationScore;

            // 2. Vegetarian compatibility (30%)
            let vegScore = 0;
            if (user.vegetarian_mode && dietitian.veg_only) {
                vegScore = 30;
            } else if (!user.vegetarian_mode) {
                vegScore = 30; // No penalty if client doesn't require veg
            }
            score += vegScore;
            breakdown.vegetarian = vegScore;

            // 3. Budget alignment (20%)
            const consultationFee = dietitian.fees.consultation;
            const budgetScore = (consultationFee >= preferences.budget.min &&
                consultationFee <= preferences.budget.max) ? 20 : 0;
            score += budgetScore;
            breakdown.budget = budgetScore;

            // 4. Language match (10%)
            const languageMatch = preferences.preferred_languages.some(lang =>
                dietitian.languages.includes(lang)
            );
            const languageScore = languageMatch ? 10 : 0;
            score += languageScore;
            breakdown.language = languageScore;

            return {
                dietitian,
                matchScore: score,
                matchBreakdown: breakdown
            };
        });

        // Sort by match score
        scoredDietitians.sort((a, b) => b.matchScore - a.matchScore);

        res.status(200).json({
            success: true,
            count: scoredDietitians.length,
            data: scoredDietitians
        });
    } catch (error) {
        console.error('Matching error:', error);
        res.status(500).json({
            success: false,
            message: 'Error matching dietitians',
            error: error.message
        });
    }
};
