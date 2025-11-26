const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
    booking_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true,
        index: true
    },
    dietitian_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    client_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    plan_type: {
        type: String,
        enum: ['structured', 'pdf'],
        default: 'structured'
    },
    // For structured plans
    meals: {
        breakfast: [{
            item: String,
            quantity: String,
            calories: Number,
            notes: String
        }],
        lunch: [{
            item: String,
            quantity: String,
            calories: Number,
            notes: String
        }],
        dinner: [{
            item: String,
            quantity: String,
            calories: Number,
            notes: String
        }],
        snacks: [{
            item: String,
            quantity: String,
            calories: Number,
            notes: String
        }]
    },
    // General instructions
    instructions: {
        type: String,
        maxlength: 5000
    },
    duration_weeks: {
        type: Number,
        default: 4,
        min: 1
    },
    daily_calorie_target: {
        type: Number
    },
    // For PDF plans
    pdf_file: {
        filename: String,
        path: String,
        uploadedAt: Date
    },
    // Additional guidelines
    dos: [{
        type: String
    }],
    donts: [{
        type: String
    }],
    supplements: [{
        name: String,
        dosage: String,
        timing: String
    }],
    // Tracking
    is_active: {
        type: Boolean,
        default: true
    },
    version: {
        type: Number,
        default: 1
    }
}, {
    timestamps: true
});

// Index for efficient queries
planSchema.index({ booking_id: 1, is_active: 1 });
planSchema.index({ dietitian_id: 1, createdAt: -1 });

module.exports = mongoose.model('Plan', planSchema);
