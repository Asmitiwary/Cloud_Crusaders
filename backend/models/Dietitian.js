const mongoose = require('mongoose');

const dietitianSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    bio: {
        type: String,
        required: [true, 'Bio is required'],
        maxlength: 1000
    },
    specialization: [{
        type: String,
        enum: [
            'weight_loss',
            'weight_gain',
            'diabetes',
            'heart_health',
            'sports_nutrition',
            'pregnancy',
            'pediatric',
            'geriatric',
            'digestive_health',
            'vegetarian_vegan',
            'general_wellness'
        ]
    }],
    veg_only: {
        type: Boolean,
        default: false
    },
    fees: {
        consultation: {
            type: Number,
            required: [true, 'Consultation fee is required'],
            min: 0
        },
        follow_up: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    availability: {
        days: [{
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        }],
        time_slots: [{
            start: String,
            end: String
        }]
    },
    certificates: [{
        filename: String,
        path: String,
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    rating: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        count: {
            type: Number,
            default: 0
        }
    },
    total_clients: {
        type: Number,
        default: 0
    },
    years_experience: {
        type: Number,
        default: 0,
        min: 0
    },
    languages: [{
        type: String
    }]
}, {
    timestamps: true
});

// Index for search optimization
dietitianSchema.index({ specialization: 1, veg_only: 1, approval_status: 1 });

module.exports = mongoose.model('Dietitian', dietitianSchema);
