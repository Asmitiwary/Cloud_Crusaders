const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

// @desc    Get message history for a booking
// @route   GET /api/messages/:booking_id
// @access  Private
router.get('/:booking_id', protect, async (req, res) => {
    try {
        const { booking_id } = req.params;
        const { limit = 50, skip = 0 } = req.query;

        const messages = await Message.find({ booking_id })
            .populate('sender_id', 'name email')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip));

        const total = await Message.countDocuments({ booking_id });

        res.status(200).json({
            success: true,
            count: messages.length,
            total,
            data: messages.reverse() // Reverse to show oldest first
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching messages',
            error: error.message
        });
    }
});

module.exports = router;
