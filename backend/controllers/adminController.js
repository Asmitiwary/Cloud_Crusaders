const Dietitian = require('../models/Dietitian');

// @desc    Get all pending dietitian approvals
// @route   GET /api/admin/dietitians/pending
// @access  Private (Admin only)
exports.getPendingDietitians = async (req, res) => {
    try {
        const dietitians = await Dietitian.find({ approval_status: 'pending' })
            .populate('user_id', 'name email phone')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: dietitians.length,
            data: dietitians
        });
    } catch (error) {
        console.error('Get pending dietitians error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching pending dietitians',
            error: error.message
        });
    }
};

// @desc    Approve dietitian
// @route   PUT /api/admin/dietitians/:id/approve
// @access  Private (Admin only)
exports.approveDietitian = async (req, res) => {
    try {
        const dietitian = await Dietitian.findById(req.params.id);

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Dietitian not found'
            });
        }

        dietitian.approval_status = 'approved';
        await dietitian.save();

        res.status(200).json({
            success: true,
            message: 'Dietitian approved successfully',
            data: dietitian
        });
    } catch (error) {
        console.error('Approve dietitian error:', error);
        res.status(500).json({
            success: false,
            message: 'Error approving dietitian',
            error: error.message
        });
    }
};

// @desc    Reject dietitian
// @route   PUT /api/admin/dietitians/:id/reject
// @access  Private (Admin only)
exports.rejectDietitian = async (req, res) => {
    try {
        const dietitian = await Dietitian.findById(req.params.id);

        if (!dietitian) {
            return res.status(404).json({
                success: false,
                message: 'Dietitian not found'
            });
        }

        dietitian.approval_status = 'rejected';
        await dietitian.save();

        res.status(200).json({
            success: true,
            message: 'Dietitian rejected',
            data: dietitian
        });
    } catch (error) {
        console.error('Reject dietitian error:', error);
        res.status(500).json({
            success: false,
            message: 'Error rejecting dietitian',
            error: error.message
        });
    }
};

// @desc    Get all dietitians
// @route   GET /api/admin/dietitians
// @access  Private (Admin only)
exports.getAllDietitians = async (req, res) => {
    try {
        const dietitians = await Dietitian.find()
            .populate('user_id', 'name email phone')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: dietitians.length,
            data: dietitians
        });
    } catch (error) {
        console.error('Get all dietitians error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dietitians',
            error: error.message
        });
    }
};
