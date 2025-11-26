const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    client_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    dietitian_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    booking_type: {
        type: String,
        enum: ['consultation', 'follow_up'],
        default: 'consultation'
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'completed', 'cancelled'],
        default: 'pending'
    },
    payment_status: {
        type: String,
        enum: ['pending', 'paid', 'refunded'],
        default: 'pending'
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    stripe_session_id: {
        type: String
    },
    stripe_payment_intent: {
        type: String
    },
    scheduled_date: {
        type: Date
    },
    scheduled_time: {
        start: String,
        end: String
    },
    plan_pdf: {
        filename: String,
        path: String,
        uploadedAt: Date
    },
    notes: {
        type: String,
        maxlength: 2000
    },
    dietitian_notes: {
        type: String,
        maxlength: 5000
    },
    client_goals: {
        type: String,
        maxlength: 1000
    },
    client_allergies: {
        type: String,
        maxlength: 500
    },
    cancellation_reason: {
        type: String
    },
    cancelled_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    cancelled_at: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for efficient queries
bookingSchema.index({ client_id: 1, status: 1 });
bookingSchema.index({ dietitian_id: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
