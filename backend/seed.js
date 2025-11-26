require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Dietitian = require('./models/Dietitian');
const ClientPreference = require('./models/ClientPreference');
const Booking = require('./models/Booking');
const Message = require('./models/Message');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aaharverse');
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        // Clear existing data
        await User.deleteMany({});
        await Dietitian.deleteMany({});
        await ClientPreference.deleteMany({});
        await Booking.deleteMany({});
        await Message.deleteMany({});

        console.log('🗑️  Cleared existing data');

        // Create Admin
        const admin = await User.create({
            email: 'admin@aaharverse.co',
            password: 'admin123',
            name: 'Admin User',
            role: 'admin'
        });
        console.log('✅ Created admin user');

        // Create Dietitians (5 total, 2 veg-only)
        const dietitianUsers = await User.insertMany([
            {
                email: 'priya.sharma@dietitian.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Dr. Priya Sharma',
                role: 'dietitian',
                phone: '+91-9876543210'
            },
            {
                email: 'rajesh.kumar@dietitian.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Dr. Rajesh Kumar',
                role: 'dietitian',
                phone: '+91-9876543211',
                vegetarian_mode: true
            },
            {
                email: 'anita.desai@dietitian.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Dr. Anita Desai',
                role: 'dietitian',
                phone: '+91-9876543212',
                vegetarian_mode: true
            },
            {
                email: 'vikram.singh@dietitian.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Dr. Vikram Singh',
                role: 'dietitian',
                phone: '+91-9876543213'
            },
            {
                email: 'meera.patel@dietitian.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Dr. Meera Patel',
                role: 'dietitian',
                phone: '+91-9876543214'
            }
        ]);
        console.log('✅ Created 5 dietitian users');

        // Create Dietitian Profiles
        const dietitianProfiles = await Dietitian.insertMany([
            {
                user_id: dietitianUsers[0]._id,
                bio: 'Certified nutritionist with 8 years of experience in weight management and sports nutrition. Specialized in creating personalized meal plans.',
                specialization: ['weight_loss', 'sports_nutrition', 'general_wellness'],
                veg_only: false,
                fees: { consultation: 1500, follow_up: 800 },
                availability: {
                    days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
                    time_slots: [{ start: '09:00', end: '17:00' }]
                },
                approval_status: 'approved',
                years_experience: 8,
                languages: ['English', 'Hindi'],
                rating: { average: 4.5, count: 45 },
                total_clients: 120
            },
            {
                user_id: dietitianUsers[1]._id,
                bio: 'Vegetarian nutrition specialist with expertise in plant-based diets. Helping clients achieve optimal health through vegetarian nutrition.',
                specialization: ['vegetarian_vegan', 'weight_loss', 'diabetes'],
                veg_only: true,
                fees: { consultation: 1800, follow_up: 900 },
                availability: {
                    days: ['monday', 'wednesday', 'friday', 'saturday'],
                    time_slots: [{ start: '10:00', end: '18:00' }]
                },
                approval_status: 'approved',
                years_experience: 10,
                languages: ['English', 'Hindi', 'Gujarati'],
                rating: { average: 4.8, count: 67 },
                total_clients: 150
            },
            {
                user_id: dietitianUsers[2]._id,
                bio: 'Passionate about vegetarian and vegan nutrition. Specializing in pregnancy nutrition and pediatric care with plant-based approaches.',
                specialization: ['vegetarian_vegan', 'pregnancy', 'pediatric'],
                veg_only: true,
                fees: { consultation: 2000, follow_up: 1000 },
                availability: {
                    days: ['tuesday', 'thursday', 'saturday', 'sunday'],
                    time_slots: [{ start: '11:00', end: '19:00' }]
                },
                approval_status: 'approved',
                years_experience: 12,
                languages: ['English', 'Hindi', 'Marathi'],
                rating: { average: 4.9, count: 89 },
                total_clients: 200
            },
            {
                user_id: dietitianUsers[3]._id,
                bio: 'Heart health and diabetes management specialist. Evidence-based nutrition counseling for chronic disease management.',
                specialization: ['heart_health', 'diabetes', 'weight_loss'],
                veg_only: false,
                fees: { consultation: 1600, follow_up: 850 },
                availability: {
                    days: ['monday', 'tuesday', 'thursday', 'friday'],
                    time_slots: [{ start: '08:00', end: '16:00' }]
                },
                approval_status: 'approved',
                years_experience: 15,
                languages: ['English', 'Hindi', 'Punjabi'],
                rating: { average: 4.7, count: 112 },
                total_clients: 280
            },
            {
                user_id: dietitianUsers[4]._id,
                bio: 'Geriatric nutrition expert focusing on elderly care and digestive health. Compassionate approach to senior wellness.',
                specialization: ['geriatric', 'digestive_health', 'general_wellness'],
                veg_only: false,
                fees: { consultation: 1400, follow_up: 750 },
                availability: {
                    days: ['monday', 'wednesday', 'friday'],
                    time_slots: [{ start: '09:00', end: '15:00' }]
                },
                approval_status: 'pending',
                years_experience: 6,
                languages: ['English', 'Hindi'],
                rating: { average: 4.3, count: 28 },
                total_clients: 65
            }
        ]);
        console.log('✅ Created 5 dietitian profiles (2 veg-only, 4 approved, 1 pending)');

        // Create Clients
        const clientUsers = await User.insertMany([
            {
                email: 'amit.verma@client.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Amit Verma',
                role: 'client',
                phone: '+91-9123456789',
                vegetarian_mode: true
            },
            {
                email: 'sneha.reddy@client.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Sneha Reddy',
                role: 'client',
                phone: '+91-9123456790',
                vegetarian_mode: false
            },
            {
                email: 'karan.mehta@client.com',
                password: await bcrypt.hash('password123', 10),
                name: 'Karan Mehta',
                role: 'client',
                phone: '+91-9123456791',
                vegetarian_mode: true
            }
        ]);
        console.log('✅ Created 3 client users');

        // Create Client Preferences
        await ClientPreference.insertMany([
            {
                user_id: clientUsers[0]._id,
                goals: ['weight_loss', 'general_wellness'],
                allergies: ['peanuts'],
                dietary_restrictions: ['vegetarian'],
                cuisine_likes: ['Indian', 'Mediterranean'],
                cuisine_dislikes: ['Chinese'],
                cooking_skill: 'intermediate',
                budget: { min: 1000, max: 2000 },
                preferred_languages: ['Hindi', 'English'],
                health_conditions: ['None'],
                activity_level: 'moderately_active'
            },
            {
                user_id: clientUsers[1]._id,
                goals: ['weight_gain', 'muscle_building'],
                allergies: [],
                dietary_restrictions: [],
                cuisine_likes: ['Indian', 'Italian', 'Mexican'],
                cuisine_dislikes: [],
                cooking_skill: 'beginner',
                budget: { min: 1200, max: 1800 },
                preferred_languages: ['English'],
                health_conditions: ['None'],
                activity_level: 'very_active'
            },
            {
                user_id: clientUsers[2]._id,
                goals: ['disease_management', 'general_wellness'],
                allergies: ['dairy'],
                dietary_restrictions: ['vegan', 'gluten_free'],
                cuisine_likes: ['Indian', 'Thai'],
                cuisine_dislikes: ['American'],
                cooking_skill: 'advanced',
                budget: { min: 1500, max: 2500 },
                preferred_languages: ['Hindi', 'English', 'Gujarati'],
                health_conditions: ['Diabetes Type 2'],
                activity_level: 'lightly_active'
            }
        ]);
        console.log('✅ Created 3 client preferences');

        // Create Bookings
        const bookings = await Booking.insertMany([
            {
                client_id: clientUsers[0]._id,
                dietitian_id: dietitianUsers[1]._id,
                booking_type: 'consultation',
                status: 'confirmed',
                payment_status: 'paid',
                amount: 1800,
                stripe_session_id: 'cs_test_mock_session_1',
                stripe_payment_intent: 'pi_test_mock_intent_1',
                scheduled_date: new Date('2025-11-25'),
                scheduled_time: { start: '10:00', end: '11:00' },
                notes: 'First consultation for weight loss journey'
            },
            {
                client_id: clientUsers[1]._id,
                dietitian_id: dietitianUsers[0]._id,
                booking_type: 'consultation',
                status: 'confirmed',
                payment_status: 'paid',
                amount: 1500,
                stripe_session_id: 'cs_test_mock_session_2',
                stripe_payment_intent: 'pi_test_mock_intent_2',
                scheduled_date: new Date('2025-11-26'),
                scheduled_time: { start: '14:00', end: '15:00' },
                notes: 'Muscle building and weight gain consultation'
            }
        ]);
        console.log('✅ Created 2 bookings');

        // Create Sample Messages
        await Message.insertMany([
            {
                booking_id: bookings[0]._id,
                sender_id: clientUsers[0]._id,
                content: 'Hello Dr. Sharma! Looking forward to our consultation.',
                message_type: 'text',
                read_status: true,
                read_at: new Date()
            },
            {
                booking_id: bookings[0]._id,
                sender_id: dietitianUsers[1]._id,
                content: 'Hello Amit! Great to connect with you. I\'ve reviewed your preferences and I\'m excited to help you on your wellness journey.',
                message_type: 'text',
                read_status: true,
                read_at: new Date()
            },
            {
                booking_id: bookings[0]._id,
                sender_id: clientUsers[0]._id,
                content: 'Thank you! I have some questions about meal planning.',
                message_type: 'text',
                read_status: false
            },
            {
                booking_id: bookings[1]._id,
                sender_id: clientUsers[1]._id,
                content: 'Hi Dr. Sharma, excited for our session!',
                message_type: 'text',
                read_status: true,
                read_at: new Date()
            },
            {
                booking_id: bookings[1]._id,
                sender_id: dietitianUsers[0]._id,
                content: 'Hello Sneha! I\'ll prepare a comprehensive muscle-building plan for you.',
                message_type: 'text',
                read_status: false
            }
        ]);
        console.log('✅ Created sample chat messages');

        console.log('\n🎉 Seed data created successfully!\n');
        console.log('📧 Login Credentials:');
        console.log('   Admin: admin@aaharverse.co / admin123');
        console.log('   Dietitian 1 (Veg): rajesh.kumar@dietitian.com / password123');
        console.log('   Dietitian 2 (Veg): anita.desai@dietitian.com / password123');
        console.log('   Client 1 (Veg): amit.verma@client.com / password123');
        console.log('   Client 2: sneha.reddy@client.com / password123');
        console.log('   Client 3 (Vegan): karan.mehta@client.com / password123\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

connectDB().then(() => seedData());
