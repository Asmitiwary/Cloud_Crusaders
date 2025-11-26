# AaharVerse.co - Technical Handoff Document

## Executive Summary

AaharVerse.co is a full-stack dietitian-client marketplace MVP with integrated gamification and sustainability tracking. The platform enables clients to find and book certified dietitians, communicate in real-time, learn through interactive quizzes, and track their environmental impact.

---

## System Architecture

### Technology Stack

**Backend (Node.js + Express)**
- Runtime: Node.js 18
- Framework: Express.js
- Database: MongoDB with Mongoose ODM
- Authentication: JWT (jsonwebtoken)
- Real-time: Socket.IO
- Payments: Stripe
- File Upload: Multer

**Gamification Microservice (Python FastAPI)**
- Runtime: Python 3.11
- Framework: FastAPI
- Database: MongoDB with Motor (async)
- Authentication: JWT validation (shared secret)

**Frontend (React)**
- Build Tool: Vite
- Framework: React 18
- Routing: React Router v6
- HTTP Client: Axios
- Real-time: Socket.IO Client
- Payments: Stripe.js

**Infrastructure**
- Containerization: Docker + Docker Compose
- Database: MongoDB 7.0
- Reverse Proxy: Nginx (frontend)

### Service Communication

```
┌──────────────┐
│   Frontend   │
│  Port 3000   │
└──────┬───────┘
       │
       ├─────────────┐
       │             │
┌──────▼──────┐  ┌──▼──────────┐
│   Backend   │  │ Gamification│
│  Port 5000  │  │  Port 8000  │
│             │  │             │
│ • REST API  │  │ • REST API  │
│ • Socket.IO │  │             │
└──────┬──────┘  └──────┬──────┘
       │                │
       └────────┬───────┘
                │
         ┌──────▼──────┐
         │   MongoDB   │
         │  Port 27017 │
         └─────────────┘
```

---

## JWT Authentication Flow

### Registration/Login
1. User submits credentials to `/api/auth/register` or `/api/auth/login`
2. Backend validates credentials
3. Backend generates JWT with user ID payload
4. JWT returned to client with user object
5. Client stores JWT in localStorage
6. Client includes JWT in Authorization header for all requests

### Token Structure
```javascript
{
  id: "user_mongodb_id",
  iat: timestamp,
  exp: timestamp
}
```

### Token Validation
- **Backend**: Middleware extracts token from `Authorization: Bearer <token>`
- **Gamification**: Same JWT secret validates tokens
- **Socket.IO**: Token passed in `auth.token` during connection

### Shared Secret
Both Node backend and Python gamification service use the same `JWT_SECRET` environment variable to validate tokens, enabling seamless authentication across services.

---

## Socket.IO Real-Time Messaging

### Architecture

**Connection Lifecycle**
1. Client obtains JWT from login
2. Client connects to Socket.IO server with token in auth
3. Server validates JWT and extracts user_id
4. Connection established, user_id attached to socket
5. User joins booking threads
6. Messages sent/received in real-time
7. Messages persisted to MongoDB

### Event Flow

```javascript
// Client Side
socket.emit('join_thread', { booking_id: '123' });
socket.emit('message:create', { booking_id: '123', content: 'Hello' });
socket.on('message:new', (data) => { /* handle new message */ });

// Server Side
io.on('connection', (socket) => {
  socket.on('join_thread', (data) => {
    socket.join(data.booking_id);
  });
  
  socket.on('message:create', async (data) => {
    const message = await Message.create({...});
    io.to(data.booking_id).emit('message:new', message);
  });
});
```

### Threading Model
- Each booking has a unique `booking_id`
- Messages are grouped by `booking_id` (thread)
- Only participants in a booking can access messages
- Socket rooms use `booking_id` as room name

### Message Persistence
- All messages saved to MongoDB `messages` collection
- REST endpoint `/api/messages/:booking_id` retrieves history
- Supports pagination with `limit` and `skip` parameters

### Features Implemented
- ✅ JWT-authenticated connections
- ✅ Thread-based messaging (booking_id)
- ✅ Real-time message delivery
- ✅ Typing indicators
- ✅ Read receipts
- ✅ Message persistence
- ✅ Message history API

---

## Gamification System

### XP Calculation Logic

**Quiz Scoring**
```python
def calculate_quiz_xp(score, total_questions):
    percentage = (score / total_questions) * 100
    
    if percentage >= 80:
        return 70  # 50 base + 20 bonus
    elif percentage >= 60:
        return 50  # base XP
    else:
        return 25  # 50% of base
```

**Eco-Action Scoring**
```python
def calculate_eco_xp(co2_saved_kg):
    if co2_saved_kg > 5:
        return 50, 'high'
    elif co2_saved_kg >= 1:
        return 25, 'medium'
    else:
        return 10, 'low'
```

### XP Ledger
- Every XP transaction recorded in `xp_ledger` collection
- Tracks: user_id, amount, source, description, timestamp
- Enables audit trail and analytics

### Badge System

**Badge Unlocking Logic**
1. After XP is added, check badge requirements
2. Compare user's total XP and achievements
3. Unlock badges that meet criteria
4. Return newly unlocked badges to user

**Badge Requirements**
```javascript
{
  name: 'Eco Warrior',
  xp_required: 500,
  special_requirement: '5_eco_actions'
}
```

### Level Progression
- Simple formula: `level = total_xp // 100`
- Example: 500 XP = Level 5
- No level cap in MVP

### Data Models

**UserXP**
```javascript
{
  user_id: String,
  total_xp: Number,
  level: Number,
  badges: [String],
  streak_days: Number,
  quizzes_completed: Number,
  eco_actions_completed: Number
}
```

**XPEntry**
```javascript
{
  user_id: String,
  amount: Number,
  source: 'quiz' | 'eco_action' | 'streak' | 'booking',
  source_id: String,
  description: String,
  created_at: Date
}
```

---

## Matching Algorithm

### Weighted Scoring System

```javascript
// 40% - Specialization Match
const specializationMatch = client.goals.some(goal =>
  dietitian.specialization.includes(goal)
);
const specializationScore = specializationMatch ? 40 : 0;

// 30% - Vegetarian Compatibility
let vegScore = 0;
if (client.vegetarian_mode && dietitian.veg_only) {
  vegScore = 30;  // Perfect match
} else if (!client.vegetarian_mode) {
  vegScore = 30;  // No restriction
}

// 20% - Budget Alignment
const budgetScore = (
  dietitian.fees.consultation >= client.budget.min &&
  dietitian.fees.consultation <= client.budget.max
) ? 20 : 0;

// 10% - Language Match
const languageScore = client.preferred_languages.some(lang =>
  dietitian.languages.includes(lang)
) ? 10 : 0;

const totalScore = specializationScore + vegScore + budgetScore + languageScore;
```

### Match Breakdown
Results include:
- Total match score (0-100)
- Breakdown by category
- Sorted by score (highest first)

---

## Stripe Payment Integration

### Payment Flow

1. **Create Booking**
   - Client selects dietitian and booking type
   - Backend creates booking with `payment_status: 'pending'`
   - Backend creates Stripe Checkout Session
   - Returns checkout URL to client

2. **Stripe Checkout**
   - Client redirected to Stripe-hosted checkout
   - Enters payment details
   - Stripe processes payment

3. **Payment Verification**
   - Client redirected back with `session_id`
   - Frontend calls `/api/booking/verify-payment`
   - Backend retrieves session from Stripe
   - If `payment_status === 'paid'`, update booking
   - Booking status: `confirmed`, payment_status: `paid`

### Test Mode
- Use test API keys (sk_test_...)
- Test card: 4242 4242 4242 4242
- Any future expiry, any CVC

### Production Considerations
- Use production API keys
- Enable webhook for payment events
- Handle failed payments
- Implement refund logic

---

## Vegetarian Mode

### Implementation

**User Level**
- `vegetarian_mode` boolean flag on User model
- Set during registration or profile update

**Dietitian Level**
- `veg_only` boolean flag on Dietitian model
- Indicates dietitian specializes in vegetarian nutrition

**Filtering**
- Search: `?veg_only=true` returns only veg-only dietitians
- Matching: If client has `vegetarian_mode=true`, only match with `veg_only=true` dietitians
- Quizzes: `is_vegetarian_friendly` flag filters quizzes

### Matching Logic
```javascript
if (user.vegetarian_mode) {
  query.veg_only = true;  // Only show veg-only dietitians
}
```

---

## File Upload System

### Certificate Upload
- **Endpoint**: `POST /api/dietitian/certificates`
- **Middleware**: Multer with file type validation
- **Allowed**: JPEG, JPG, PNG, PDF
- **Max Size**: 5MB
- **Storage**: Local filesystem (`uploads/certificates/`)
- **Naming**: `cert-{timestamp}-{random}.{ext}`

### Plan PDF Upload
- **Endpoint**: `POST /api/booking/:id/upload-plan`
- **Middleware**: Multer with PDF-only validation
- **Max Size**: 5MB
- **Storage**: Local filesystem (`uploads/plans/`)
- **Naming**: `plan-{timestamp}-{random}.pdf`

### Production Recommendations
- Use cloud storage (AWS S3, Google Cloud Storage)
- Implement CDN for file delivery
- Add virus scanning
- Implement file versioning

---

## Database Schema

### Key Collections

**users**
```javascript
{
  email: String (unique),
  password: String (hashed),
  role: 'client' | 'dietitian' | 'admin',
  name: String,
  vegetarian_mode: Boolean,
  phone: String
}
```

**dietitians**
```javascript
{
  user_id: ObjectId (ref: User),
  bio: String,
  specialization: [String],
  veg_only: Boolean,
  fees: { consultation: Number, follow_up: Number },
  availability: { days: [String], time_slots: [Object] },
  certificates: [{ filename, path, uploadedAt }],
  approval_status: 'pending' | 'approved' | 'rejected',
  rating: { average: Number, count: Number }
}
```

**bookings**
```javascript
{
  client_id: ObjectId,
  dietitian_id: ObjectId,
  booking_type: 'consultation' | 'follow_up',
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled',
  payment_status: 'pending' | 'paid' | 'refunded',
  amount: Number,
  stripe_session_id: String,
  scheduled_date: Date,
  plan_pdf: { filename, path, uploadedAt }
}
```

**messages**
```javascript
{
  booking_id: ObjectId (indexed),
  sender_id: ObjectId,
  content: String,
  message_type: 'text' | 'file' | 'system',
  read_status: Boolean,
  read_at: Date,
  createdAt: Date
}
```

---

## Future Twilio Integration

### SMS Notifications

**Use Cases**
1. Booking confirmation
2. Appointment reminders (24h before)
3. Payment receipts
4. Plan uploaded notification
5. Message notifications

**Implementation Steps**
1. Install Twilio SDK: `npm install twilio`
2. Add environment variables:
   ```
   TWILIO_ACCOUNT_SID=...
   TWILIO_AUTH_TOKEN=...
   TWILIO_PHONE_NUMBER=...
   ```
3. Create service: `services/twilioService.js`
4. Add routes: `routes/twilio.js`

**Example Code**
```javascript
const twilio = require('twilio')(accountSid, authToken);

async function sendBookingConfirmation(booking) {
  await twilio.messages.create({
    to: booking.client.phone,
    from: twilioPhoneNumber,
    body: `Booking confirmed with ${booking.dietitian.name} on ${booking.date}`
  });
}
```

### Video Consultations

**Use Cases**
1. Live video consultations
2. Screen sharing for diet plans
3. Recording sessions

**Implementation Steps**
1. Install Twilio Video SDK: `npm install twilio-video`
2. Create video rooms endpoint
3. Generate access tokens
4. Frontend: Integrate Twilio Video React components

**Example Code**
```javascript
// Backend - Create room
const room = await twilioClient.video.rooms.create({
  uniqueName: `booking-${bookingId}`,
  type: 'group',
  maxParticipants: 2
});

// Backend - Generate token
const token = new AccessToken(accountSid, apiKey, apiSecret);
token.identity = userId;
token.addGrant(new VideoGrant({ room: room.uniqueName }));

// Frontend - Join room
import Video from 'twilio-video';
const room = await Video.connect(token, { name: roomName });
```

### Integration Points
- **Booking Creation**: Send SMS confirmation
- **24h Before**: Send reminder SMS
- **Plan Upload**: Notify client via SMS
- **Video Button**: Add "Start Video Call" in messaging UI
- **Webhook**: Handle Twilio events (call ended, recording ready)

---

## Security Considerations

### Current Implementation
- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ Role-based access control
- ✅ Input validation (express-validator)
- ✅ CORS configuration
- ✅ File type validation
- ✅ File size limits

### Production Recommendations
- [ ] Rate limiting (express-rate-limit)
- [ ] Helmet.js for security headers
- [ ] HTTPS/TLS encryption
- [ ] Environment variable validation
- [ ] SQL injection prevention (using Mongoose)
- [ ] XSS protection
- [ ] CSRF tokens for state-changing operations
- [ ] API key rotation
- [ ] Audit logging

---

## Monitoring & Logging

### Current Implementation
- Console logging for key events
- Error logging in catch blocks

### Production Recommendations
- **Logging**: Winston or Pino
- **Monitoring**: Datadog, New Relic, or Sentry
- **Metrics**: Prometheus + Grafana
- **Alerts**: PagerDuty or Opsgenie
- **Health Checks**: `/health` endpoints
- **Uptime Monitoring**: Pingdom or UptimeRobot

---

## Scaling Considerations

### Current Limitations
- Single MongoDB instance
- In-memory Socket.IO (doesn't scale horizontally)
- Local file storage

### Scaling Recommendations

**Database**
- MongoDB Atlas with replica sets
- Read replicas for analytics
- Sharding for large datasets

**Backend**
- Load balancer (Nginx, AWS ALB)
- Multiple backend instances
- Redis adapter for Socket.IO
- Session store in Redis

**File Storage**
- AWS S3 or Google Cloud Storage
- CDN for static assets (CloudFlare, CloudFront)

**Caching**
- Redis for frequently accessed data
- Cache dietitian search results
- Cache quiz data

---

## Testing Strategy

### Unit Tests
- **Backend**: Jest + Supertest
- **Gamification**: Pytest
- **Frontend**: Vitest + React Testing Library

### Integration Tests
- API endpoint testing
- Database operations
- Socket.IO events

### E2E Tests
- Playwright or Cypress
- Critical user flows:
  - Registration → Onboarding → Search → Booking → Payment
  - Messaging flow
  - Quiz completion

---

## Deployment Checklist

### Pre-Deployment
- [ ] Update all environment variables
- [ ] Use production database
- [ ] Enable HTTPS
- [ ] Configure CORS for production domain
- [ ] Set up Stripe production keys
- [ ] Configure cloud file storage
- [ ] Set up monitoring and logging
- [ ] Create database backups
- [ ] Load test critical endpoints

### Post-Deployment
- [ ] Verify all services running
- [ ] Test authentication flow
- [ ] Test payment flow
- [ ] Test real-time messaging
- [ ] Monitor error rates
- [ ] Check database connections
- [ ] Verify file uploads working

---

## API Rate Limits (Recommended)

```javascript
// Suggested limits
{
  '/api/auth/login': '5 requests per 15 minutes',
  '/api/auth/register': '3 requests per hour',
  '/api/*': '100 requests per 15 minutes',
  '/api/messages/*': '200 requests per 15 minutes'
}
```

---

## Contact & Support

### Key Files
- **README.md**: Setup and usage instructions
- **HANDOFF.md**: This technical document
- **docker-compose.yml**: Service orchestration
- **backend/server.js**: Backend entry point
- **gamification/main.py**: Gamification entry point
- **frontend/src/App.jsx**: Frontend routing

### Quick Commands
```bash
# Start all services
docker-compose up --build

# Seed database
docker exec -it aaharverse-backend npm run seed
docker exec -it aaharverse-gamification python seed_data.py

# View logs
docker-compose logs -f backend
docker-compose logs -f gamification
docker-compose logs -f frontend

# Stop services
docker-compose down

# Reset database
docker-compose down -v
```

---

**Document Version**: 1.0  
**Last Updated**: 2025-11-23  
**Platform**: AaharVerse.co MVP
