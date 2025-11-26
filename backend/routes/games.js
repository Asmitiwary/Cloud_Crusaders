const express = require('express');
const router = express.Router();
const Game = require('../models/Game');
const GameSession = require('../models/GameSession');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/games
// @desc    List all active games
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const games = await Game.find({ isActive: true }).select('-config.assets'); // Light payload
        res.json({ success: true, data: games });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @route   GET /api/games/:slug
// @desc    Get game details and config
// @access  Private
router.get('/:slug', protect, async (req, res) => {
    try {
        const game = await Game.findOne({ slug: req.params.slug, isActive: true });
        if (!game) {
            return res.status(404).json({ success: false, error: 'Game not found' });
        }
        res.json({ success: true, data: game });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @route   POST /api/games/session/start
// @desc    Start a new game session
// @access  Private
router.post('/session/start', protect, async (req, res) => {
    try {
        const { gameSlug } = req.body;

        const session = await GameSession.create({
            userId: req.user.id,
            gameSlug,
            startTime: Date.now()
        });

        res.json({ success: true, sessionId: session._id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @route   POST /api/games/session/end
// @desc    End a game session and calculate rewards
// @access  Private
router.post('/session/end', protect, async (req, res) => {
    try {
        const { sessionId, score, duration, events } = req.body;

        let session = await GameSession.findById(sessionId);
        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found' });
        }

        if (session.userId.toString() !== req.user.id) {
            return res.status(401).json({ success: false, error: 'Not authorized' });
        }

        // Update session
        session.score = score;
        session.duration = duration;
        session.events = events;
        session.completed = true;

        // TODO: Call Python Microservice for XP calculation validation
        // For now, simple calculation: Score / 10
        const xpEarned = Math.floor(score / 10);
        session.xpEarned = xpEarned;

        await session.save();

        // Update User Total XP (Mock implementation, should be via Gamification Service)
        // await User.findByIdAndUpdate(req.user.id, { $inc: { xp: xpEarned } });

        res.json({
            success: true,
            data: {
                xpEarned,
                badgesUnlocked: [] // Placeholder
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

module.exports = router;
