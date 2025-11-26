require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const connectDB = require('./config/db');
const { initializeSocket } = require('./config/socket');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

// Initialize Socket.IO
initializeSocket(server);

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploads)
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/dietitian', require('./routes/dietitian'));
app.use('/api/client', require('./routes/client'));
app.use('/api/booking', require('./routes/booking'));
app.use('/api/consultations', require('./routes/consultation'));
app.use('/api/messages', require('./routes/message'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/games', require('./routes/games'));

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'AaharVerse Backend is running',
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║        🥗 AaharVerse Backend Server Running 🥗        ║
║                                                       ║
║        Port: ${PORT}                                    ║
║        Environment: ${process.env.NODE_ENV || 'development'}                       ║
║        Socket.IO: ✅ Enabled                          ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    server.close(() => process.exit(1));
});
