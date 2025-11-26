const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    gameSlug: {
        type: String,
        required: true
    },
    score: {
        type: Number,
        default: 0
    },
    maxScore: {
        type: Number,
        default: 0
    },
    duration: {
        type: Number, // Actual time played in seconds
        default: 0
    },
    completed: {
        type: Boolean,
        default: false
    },
    xpEarned: {
        type: Number,
        default: 0
    },
    events: [{
        type: Object // Flexible structure for game-specific events (e.g., "sorted_item", "hit_target")
    }]
}, {
    timestamps: true
});

// Index for leaderboard lookups
gameSessionSchema.index({ gameSlug: 1, score: -1 });
gameSessionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('GameSession', gameSessionSchema);
