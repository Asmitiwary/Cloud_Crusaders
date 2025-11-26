# AaharVerse.co - Full Stack MVP

A comprehensive dietitian-client marketplace with gamified learning, sustainability tracking, and vegetarian-only mode.

## 🚀 Quick Start with Docker

### Prerequisites
- Docker Desktop installed
- Docker Compose installed
- 8GB RAM minimum
- Ports 3000, 5000, 8000, 27017 available

### Run the Application

```bash
# Clone or navigate to the project directory
cd AaharV

# Start all services
docker-compose up --build

# Wait for all services to start (2-3 minutes)
# Access the application at http://localhost:3000
```

### Seed the Database

```bash
# In a new terminal, seed the backend data
docker exec -it aaharverse-backend npm run seed

# Seed gamification data
docker exec -it aaharverse-gamification python seed_data.py
```

### Stop the Application

```bash
docker-compose down

# To remove volumes (reset database)
docker-compose down -v
```

---

## 📦 Architecture

```
┌─────────────────┐
│  React Frontend │  Port 3000
│   (Vite + SPA)  │
└────────┬────────┘
         │
    ┌────┴─────────────────────┐
    │                          │
┌───▼──────────┐      ┌────────▼────────┐
│ Node Backend │      │ Python FastAPI  │
│ (Express +   │      │  (Gamification) │
│  Socket.IO)  │      │                 │
│ Port 5000    │      │   Port 8000     │
└──────┬───────┘      └────────┬────────┘
       │                       │
       └───────┬───────────────┘
               │
        ┌──────▼──────┐
        │   MongoDB   │
        │  Port 27017 │
        └─────────────┘
```

---

## 🔑 Demo Credentials

### Admin
- **Email**: admin@aaharverse.co
- **Password**: admin123

### Dietitian (Vegetarian Specialist)
- **Email**: rajesh.kumar@dietitian.com
- **Password**: password123

### Dietitian (Veg-Only)
- **Email**: anita.desai@dietitian.com
- **Password**: password123

### Client (Vegetarian Mode)
- **Email**: amit.verma@client.com
- **Password**: password123

### Client (Regular)
- **Email**: sneha.reddy@client.com
- **Password**: password123

---

## 🎯 Features

### Core Marketplace
- ✅ JWT-based authentication
- ✅ Role-based access (client, dietitian, admin)
- ✅ Vegetarian mode flag
- ✅ Dietitian profile management
- ✅ Certificate uploads (multer)
- ✅ Admin approval workflow
- ✅ Client preference profiles
- ✅ Weighted matching algorithm (40% specialization, 30% veg compatibility, 20% budget, 10% language)
- ✅ Advanced search with filters
- ✅ Booking system
- ✅ Stripe payment integration
- ✅ Diet plan PDF uploads

### Real-Time Messaging
- ✅ Socket.IO integration
- ✅ JWT-authenticated connections
- ✅ Thread-based chat (booking_id)
- ✅ Message persistence
- ✅ Typing indicators
- ✅ Read receipts
- ✅ REST API for message history

### Gamification (Python FastAPI)
- ✅ 10 nutrition quizzes (3 vegetarian-friendly)
- ✅ Quiz attempt tracking with scoring
- ✅ XP calculation system
- ✅ Badge unlocking (7 badges)
- ✅ Eco-actions with CO2 tier calculation
- ✅ 3 sustainability challenges
- ✅ Leaderboard
- ✅ Impact summary with equivalents

---

## 🎮 XP & Gamification Rules

### XP Earning
| Action | XP Earned |
|--------|-----------|
| Quiz (80%+ score) | 70 XP (50 + 20 bonus) |
| Quiz (60-79% score) | 50 XP |
| Quiz (<60% score) | 25 XP |
| Eco-Action (Low Impact) | 10 XP |
| Eco-Action (Medium Impact) | 25 XP |
| Eco-Action (High Impact) | 50 XP |
| Daily Streak | 5 XP/day |
| First Booking | 100 XP |

### CO2 Impact Tiers
- **Low**: < 1 kg CO2 saved
- **Medium**: 1-5 kg CO2 saved
- **High**: > 5 kg CO2 saved

### Badges
1. **Beginner** (0 XP) - Welcome badge
2. **Learner** (100 XP) - First quiz completed
3. **Eco Warrior** (500 XP + 5 eco-actions)
4. **Quiz Master** (1000 XP + 10 quizzes)
5. **Sustainability Champion** (2000 XP + 20 eco-actions)
6. **Nutrition Expert** (1000 XP, Level 10)
7. **Wellness Guru** (2000 XP, Level 20)

### Level Calculation
- 100 XP = 1 Level
- Example: 500 XP = Level 5

---

## 🔌 API Endpoints

### Backend (Node.js) - Port 5000

#### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

#### Dietitian
- `POST /api/dietitian/profile` - Create/update profile
- `POST /api/dietitian/certificates` - Upload certificates
- `GET /api/dietitian/search` - Search with filters
- `GET /api/dietitian/profile/:id` - Get profile

#### Client
- `POST /api/client/preferences` - Save preferences
- `GET /api/client/preferences` - Get preferences
- `GET /api/client/match` - Get matched dietitians

#### Booking
- `POST /api/booking/create` - Create booking + Stripe session
- `POST /api/booking/verify-payment` - Verify payment
- `POST /api/booking/:id/upload-plan` - Upload diet plan
- `GET /api/booking/:id` - Get booking details
- `PUT /api/booking/:id/cancel` - Cancel booking
- `GET /api/booking/my-bookings` - Get user bookings

#### Messages
- `GET /api/messages/:booking_id` - Get message history

#### Admin
- `GET /api/admin/dietitians/pending` - Pending approvals
- `PUT /api/admin/dietitians/:id/approve` - Approve
- `PUT /api/admin/dietitians/:id/reject` - Reject

### Gamification (Python FastAPI) - Port 8000

#### Quizzes
- `GET /api/quizzes` - List quizzes (filter by category, veg-only)
- `POST /api/quizzes` - Create quiz
- `GET /api/quizzes/{id}` - Get quiz
- `POST /api/quizzes/{id}/attempt` - Submit attempt
- `GET /api/quizzes/attempts/my-attempts` - Get user attempts

#### XP & Badges
- `GET /api/xp/user` - Get user XP summary
- `GET /api/xp/badges/all` - List all badges
- `GET /api/xp/leaderboard` - Get leaderboard

#### Eco-Actions
- `POST /api/eco/actions` - Submit eco-action
- `GET /api/eco/actions/my-actions` - Get user actions
- `GET /api/eco/challenges` - List challenges
- `POST /api/eco/challenges` - Create challenge
- `GET /api/eco/impact-summary` - Get impact summary

---

## 🔐 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://mongodb:27017/aaharverse
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
FRONTEND_URL=http://localhost:3000
MAX_FILE_SIZE=5242880
```

### Gamification (.env)
```env
PORT=8000
MONGODB_URI=mongodb://mongodb:27017/aaharverse
JWT_SECRET=your_super_secret_jwt_key_change_in_production
XP_QUIZ_COMPLETION=50
XP_QUIZ_BONUS=20
XP_ECO_LOW=10
XP_ECO_MEDIUM=25
XP_ECO_HIGH=50
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
VITE_GAMIFICATION_URL=http://localhost:8000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

---

## 💳 Stripe Integration

### Test Mode Setup
1. Create a Stripe account at https://stripe.com
2. Get your test API keys from Dashboard
3. Update environment variables with test keys
4. Use test card: `4242 4242 4242 4242`
5. Any future expiry date and CVC

### Payment Flow
1. Client creates booking
2. Backend creates Stripe Checkout session
3. Client redirected to Stripe
4. After payment, redirected back with session_id
5. Frontend calls verify-payment endpoint
6. Booking status updated to "confirmed"

---

## 📱 Socket.IO Real-Time Messaging

### Connection Flow
```javascript
// Client connects with JWT
const socket = io('http://localhost:5000', {
  auth: { token: 'your_jwt_token' }
});

// Join a booking thread
socket.emit('join_thread', { booking_id: '...' });

// Send message
socket.emit('message:create', {
  booking_id: '...',
  content: 'Hello!'
});

// Receive messages
socket.on('message:new', (data) => {
  console.log('New message:', data.message);
});

// Typing indicator
socket.emit('typing', { booking_id: '...', isTyping: true });

// Mark as read
socket.emit('message:read', { booking_id: '...' });
```

### Events
- `join_thread` - Join a conversation
- `message:create` - Send a message
- `message:new` - Receive new message
- `typing` - Typing indicator
- `user_typing` - Someone is typing
- `message:read` - Mark messages as read
- `messages_read` - Messages marked as read
- `leave_thread` - Leave conversation

---

## 🔮 Future Twilio Integration

### SMS Notifications (Planned)
```javascript
// Booking confirmation
twilio.messages.create({
  to: client.phone,
  from: twilioNumber,
  body: `Booking confirmed with ${dietitian.name} on ${date}`
});

// Appointment reminder (24h before)
// Payment receipt
// Plan uploaded notification
```

### Video Consultations (Planned)
```javascript
// Create Twilio Video room
const room = await twilio.video.rooms.create({
  uniqueName: `booking-${bookingId}`,
  type: 'group',
  maxParticipants: 2
});

// Generate access token for client
const token = new AccessToken(accountSid, apiKey, apiSecret);
token.identity = clientId;
token.addGrant(new VideoGrant({ room: room.uniqueName }));
```

### Integration Points
1. **Backend**: Add Twilio SDK to `package.json`
2. **Environment**: Add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
3. **Routes**: Create `/api/twilio/sms` and `/api/twilio/video`
4. **Frontend**: Add Twilio Video SDK for in-app video

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Gamification Tests
```bash
cd gamification
pytest tests/
```

### Manual Testing Checklist
- [ ] User registration (client, dietitian)
- [ ] Login with different roles
- [ ] Dietitian profile creation
- [ ] Admin approval workflow
- [ ] Client preferences
- [ ] Dietitian search and matching
- [ ] Booking creation
- [ ] Stripe payment (test mode)
- [ ] Real-time messaging
- [ ] Quiz completion
- [ ] XP earning
- [ ] Badge unlocking
- [ ] Eco-action submission

---

## 📊 Database Collections

### Backend Collections
- `users` - User accounts
- `dietitians` - Dietitian profiles
- `clientpreferences` - Client preferences
- `bookings` - Consultation bookings
- `messages` - Chat messages

### Gamification Collections
- `quizzes` - Quiz questions
- `quiz_attempts` - User quiz attempts
- `user_xp` - User XP and badges
- `xp_ledger` - XP transaction history
- `eco_actions` - Sustainability actions
- `challenges` - Active challenges

---

## 🛠️ Development

### Run Services Individually

#### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

#### Gamification
```bash
cd gamification
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your values
python main.py
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Add New Quiz
```bash
# Edit gamification/seed_data.py
# Add quiz to QUIZZES array
# Run seed script
docker exec -it aaharverse-gamification python seed_data.py
```

---

## 📝 Project Structure

```
AaharV/
├── backend/                 # Node.js + Express
│   ├── config/             # Database, Socket.IO
│   ├── controllers/        # Business logic
│   ├── middleware/         # Auth, upload
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── uploads/            # File storage
│   ├── server.js           # Entry point
│   ├── seed.js             # Seed script
│   └── Dockerfile
├── gamification/           # Python FastAPI
│   ├── config/             # Database
│   ├── middleware/         # JWT auth
│   ├── models/             # Pydantic models
│   ├── routes/             # API routes
│   ├── services/           # XP, badges
│   ├── main.py             # Entry point
│   ├── seed_data.py        # Seed script
│   └── Dockerfile
├── frontend/               # React + Vite
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Route pages
│   │   ├── services/       # API, Socket.IO
│   │   ├── App.jsx         # Main app
│   │   └── main.jsx        # Entry point
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml      # Orchestration
└── README.md               # This file
```

---

## 🎨 Design System

### Colors
- **Primary**: #10b981 (Green)
- **Secondary**: #8b5cf6 (Purple)
- **Accent**: #f59e0b (Amber)
- **Background**: Dark theme (#0f172a, #1e293b)

### Features
- Glassmorphism effects
- Smooth animations
- Gradient buttons
- Responsive grid
- Modern typography (Inter font)

---

## 🚀 Deployment

### Production Considerations
1. **Environment Variables**: Use production secrets
2. **Database**: Use MongoDB Atlas or managed instance
3. **File Storage**: Use S3 or cloud storage
4. **SSL/TLS**: Enable HTTPS
5. **Rate Limiting**: Add API rate limits
6. **Monitoring**: Add logging and monitoring
7. **Backup**: Regular database backups

### Recommended Stack
- **Frontend**: Vercel, Netlify
- **Backend**: AWS EC2, DigitalOcean
- **Database**: MongoDB Atlas
- **File Storage**: AWS S3
- **CDN**: CloudFlare

---

## 📞 Support

For issues or questions:
1. Check this README
2. Review API documentation
3. Check Docker logs: `docker-compose logs -f`
4. Verify environment variables

---

## 📄 License

MIT License - Feel free to use for learning and development.

---

**Built with ❤️ for AaharVerse.co**
