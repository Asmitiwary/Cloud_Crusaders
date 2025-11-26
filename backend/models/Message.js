const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    booking_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true,
        index: true
    },
    sender_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: [true, 'Message content is required'],
        maxlength: 5000
    },
    message_type: {
        type: String,
        enum: ['text', 'file', 'system'],
        default: 'text'
    },
    read_status: {
        type: Boolean,
        default: false
    },
    read_at: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for efficient message retrieval
messageSchema.index({ booking_id: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
