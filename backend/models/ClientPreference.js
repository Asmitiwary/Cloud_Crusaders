const mongoose = require('mongoose');

const clientPreferenceSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    goals: [{
        type: String,
        enum: [
            'weight_loss',
            'weight_gain',
            'muscle_building',
            'disease_management',
            'general_wellness',
            'sports_performance',
            'pregnancy_nutrition',
            'child_nutrition'
        ]
    }],
    allergies: [{
        type: String
    }],
    dietary_restrictions: [{
        type: String,
        enum: [
            'vegetarian',
            'vegan',
            'gluten_free',
            'dairy_free',
            'nut_free',
            'halal',
            'kosher',
            'low_carb',
            'keto',
            'paleo'
        ]
    }],
    cuisine_likes: [{
        type: String
    }],
    cuisine_dislikes: [{
        type: String
    }],
    cooking_skill: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'intermediate'
    },
    budget: {
        min: {
            type: Number,
            default: 0
        },
        max: {
            type: Number,
            default: 10000
        }
    },
    preferred_languages: [{
        type: String
    }],
    health_conditions: [{
        type: String
    }],
    activity_level: {
        type: String,
        enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active'],
        default: 'moderately_active'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ClientPreference', clientPreferenceSchema);
