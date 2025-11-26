const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const User = require('../models/User');

let io;

const initializeSocket = (server) => {
    io = socketIO(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3000',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    // Authentication middleware for Socket.IO
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);

            if (!user) {
                return next(new Error('Authentication error: User not found'));
            }

            socket.userId = user._id.toString();
            socket.userName = user.name;
            next();
        } catch (error) {
            next(new Error('Authentication error: Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`✅ User connected: ${socket.userName} (${socket.userId})`);

        // Join a booking thread
        socket.on('join_thread', async (data) => {
            try {
                const { booking_id } = data;
                socket.join(booking_id);
                console.log(`User ${socket.userName} joined thread ${booking_id}`);

                socket.emit('thread_joined', {
                    success: true,
                    booking_id,
                    message: 'Successfully joined thread'
                });
            } catch (error) {
                socket.emit('error', {
                    message: 'Error joining thread',
                    error: error.message
                });
            }
        });

        // Send a message
        socket.on('message:create', async (data) => {
            try {
                const { booking_id, content } = data;

                // Create message in database
                const message = await Message.create({
                    booking_id,
                    sender_id: socket.userId,
                    content,
                    message_type: 'text'
                });

                // Populate sender info
                await message.populate('sender_id', 'name email');

                // Broadcast to all users in the thread
                io.to(booking_id).emit('message:new', {
                    success: true,
                    message: {
                        _id: message._id,
                        booking_id: message.booking_id,
                        sender: {
                            _id: message.sender_id._id,
                            name: message.sender_id.name,
                            email: message.sender_id.email
                        },
                        content: message.content,
                        message_type: message.message_type,
                        read_status: message.read_status,
                        createdAt: message.createdAt
                    }
                });

                console.log(`Message sent in thread ${booking_id} by ${socket.userName}`);
            } catch (error) {
                console.error('Message creation error:', error);
                socket.emit('error', {
                    message: 'Error sending message',
                    error: error.message
                });
            }
        });

        // Typing indicator
        socket.on('typing', (data) => {
            const { booking_id, isTyping } = data;
            socket.to(booking_id).emit('user_typing', {
                userId: socket.userId,
                userName: socket.userName,
                isTyping
            });
        });

        // Mark messages as read
        socket.on('message:read', async (data) => {
            try {
                const { booking_id } = data;

                // Mark all unread messages in this thread as read
                await Message.updateMany(
                    {
                        booking_id,
                        sender_id: { $ne: socket.userId },
                        read_status: false
                    },
                    {
                        read_status: true,
                        read_at: new Date()
                    }
                );

                // Notify other users in thread
                socket.to(booking_id).emit('messages_read', {
                    booking_id,
                    read_by: socket.userId
                });
            } catch (error) {
                console.error('Mark read error:', error);
            }
        });

        // Leave thread
        socket.on('leave_thread', (data) => {
            const { booking_id } = data;
            socket.leave(booking_id);
            console.log(`User ${socket.userName} left thread ${booking_id}`);
        });

        // Disconnect
        socket.on('disconnect', () => {
            console.log(`❌ User disconnected: ${socket.userName} (${socket.userId})`);
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error('Socket.IO not initialized');
    }
    return io;
};

module.exports = { initializeSocket, getIO };
