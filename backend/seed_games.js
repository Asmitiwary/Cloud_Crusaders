const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Game = require('./models/Game');

dotenv.config();

const seedGames = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/aaharv');
        console.log('MongoDB Connected');

        const games = [
            {
                slug: 'pantry-panic',
                title: 'Pantry Panic',
                description: 'Sort groceries correctly to reduce food waste! Swipe items to Keep, Donate, or Compost.',
                thumbnail: '🥫',
                config: { duration: 60, difficulty: 'medium', assets: [] },
                isActive: true
            },
            {
                slug: 'allergic-alert',
                title: 'Allergic Alert',
                description: 'Identify foods containing specific allergens on a moving conveyor belt.',
                thumbnail: '🥜',
                config: { duration: 60, difficulty: 'hard', assets: [] },
                isActive: true
            },
            {
                slug: 'hydration-hero',
                title: 'Hydration Hero',
                description: 'Catch water droplets and avoid sugary sodas to stay hydrated!',
                thumbnail: '💧',
                config: { duration: 60, difficulty: 'easy', assets: [] },
                isActive: true
            },
            {
                slug: 'sugar-sniper',
                title: 'Sugar Sniper',
                description: 'Tap to blast hidden added sugars in common processed foods.',
                thumbnail: '🍬',
                config: { duration: 45, difficulty: 'medium', assets: [] },
                isActive: true
            },
            {
                slug: 'farmers-market-rush',
                title: 'Farmer’s Market Rush',
                description: 'Collect seasonal and local produce while avoiding imported items.',
                thumbnail: '🌽',
                config: { duration: 90, difficulty: 'medium', assets: [] },
                isActive: true
            },
            {
                slug: 'meal-budget-master',
                title: 'Meal Budget Master',
                description: 'Build a balanced meal under a specific budget constraint.',
                thumbnail: '💰',
                config: { duration: 120, difficulty: 'hard', assets: [] },
                isActive: true
            },
            {
                slug: 'spice-sensei',
                title: 'Spice Sensei',
                description: 'Match spices to their health benefits in this memory game.',
                thumbnail: '🌶️',
                config: { duration: 60, difficulty: 'medium', assets: [] },
                isActive: true
            },
            {
                slug: 'nutrient-detective',
                title: 'Nutrient Detective',
                description: 'Find the best source of specific vitamins among food choices.',
                thumbnail: '🔍',
                config: { duration: 60, difficulty: 'easy', assets: [] },
                isActive: true
            },
            {
                slug: 'mood-food-match',
                title: 'Mood & Food Match',
                description: 'Serve the right food to improve customers\' moods.',
                thumbnail: '😊',
                config: { duration: 90, difficulty: 'medium', assets: [] },
                isActive: true
            },
            {
                slug: 'veggie-vault',
                title: 'Veggie Vault',
                description: 'Unlock the vault by answering trivia about vegetables.',
                thumbnail: '🥦',
                config: { duration: 60, difficulty: 'hard', assets: [] },
                isActive: true
            },
            {
                slug: 'kitchen-clutter-cleanup',
                title: 'Kitchen Clutter Cleanup',
                description: 'Clean dirty surfaces and store food correctly to ensure hygiene.',
                thumbnail: '🧹',
                config: { duration: 45, difficulty: 'easy', assets: [] },
                isActive: true
            },
            {
                slug: 'microbe-boss-fight',
                title: 'Microbe Boss Fight',
                description: 'Battle pathogens as a probiotic hero!',
                thumbnail: '🦠',
                config: { duration: 60, difficulty: 'hard', assets: [] },
                isActive: true
            }
        ];

        // Upsert games
        for (const game of games) {
            await Game.findOneAndUpdate(
                { slug: game.slug },
                game,
                { upsert: true, new: true }
            );
            console.log(`Seeded: ${game.title}`);
        }

        console.log('Game seeding complete');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedGames();
