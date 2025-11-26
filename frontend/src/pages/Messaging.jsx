import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getSocket } from '../services/socket';

export default function Messaging() {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const socket = getSocket();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch booking details
                const bookingRes = await api.get(`/booking/${bookingId}`);
                setBooking(bookingRes.data.data);

                // Fetch message history
                const messagesRes = await api.get(`/messages/${bookingId}`);
                setMessages(messagesRes.data.data);

                setLoading(false);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Failed to load chat data');
                setLoading(false);
            }
        };

        fetchData();

        // Socket setup
        if (socket) {
            socket.emit('join_thread', { booking_id: bookingId });

            socket.on('message:new', (data) => {
                setMessages((prev) => [...prev, data.message]);
            });

            socket.on('error', (err) => {
                console.error('Socket error:', err);
            });
        }

        return () => {
            if (socket) {
                socket.emit('leave_thread', { booking_id: bookingId });
                socket.off('message:new');
                socket.off('error');
            }
        };
    }, [bookingId, socket]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        if (socket) {
            socket.emit('message:create', {
                booking_id: bookingId,
                content: newMessage
            });
            setNewMessage('');
        }
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getOtherParticipant = () => {
        if (!booking || !user) return { name: 'User', email: '' };
        return user.role === 'client' ? booking.dietitian_id : booking.client_id;
    };

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'var(--bg-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'var(--bg-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--error)'
            }}>
                {error}
            </div>
        );
    }

    const otherUser = getOtherParticipant();

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--bg-primary)',
            backgroundImage: `
                radial-gradient(circle at 100% 0%, rgba(16, 185, 129, 0.05) 0%, transparent 25%),
                radial-gradient(circle at 0% 100%, rgba(139, 92, 246, 0.05) 0%, transparent 25%)
            `,
            fontFamily: "'Inter', sans-serif"
        }}>
            {/* Header */}
            <div style={{
                padding: '1rem 2rem',
                background: 'rgba(30, 41, 59, 0.8)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                zIndex: 10
            }}>
                <button
                    onClick={() => navigate('/bookings')}
                    className="btn btn-ghost"
                    style={{ padding: '0.5rem', borderRadius: '50%' }}
                >
                    ←
                </button>
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #334155 0%, #1e293b 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem'
                }}>
                    👤
                </div>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#f1f5f9' }}>
                        {otherUser?.name || 'Chat'}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
                        {otherUser?.email}
                    </p>
                </div>
            </div>

            {/* Messages Area */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                {messages.map((msg, index) => {
                    const isOwn = msg.sender_id?._id === user.id || msg.sender?._id === user.id;
                    return (
                        <div
                            key={msg._id || index}
                            style={{
                                alignSelf: isOwn ? 'flex-end' : 'flex-start',
                                maxWidth: '70%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: isOwn ? 'flex-end' : 'flex-start'
                            }}
                        >
                            <div style={{
                                padding: '1rem 1.5rem',
                                borderRadius: '1.5rem',
                                borderBottomRightRadius: isOwn ? '0.25rem' : '1.5rem',
                                borderBottomLeftRadius: isOwn ? '1.5rem' : '0.25rem',
                                background: isOwn
                                    ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                                    : 'rgba(30, 41, 59, 0.8)',
                                color: isOwn ? 'white' : '#f1f5f9',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                border: isOwn ? 'none' : '1px solid rgba(255, 255, 255, 0.05)'
                            }}>
                                {msg.content}
                            </div>
                            <span style={{
                                fontSize: '0.75rem',
                                color: '#64748b',
                                marginTop: '0.25rem',
                                marginInline: '0.5rem'
                            }}>
                                {formatTime(msg.createdAt)}
                            </span>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{
                padding: '1.5rem 2rem',
                background: 'rgba(30, 41, 59, 0.8)',
                backdropFilter: 'blur(10px)',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
                <form
                    onSubmit={handleSendMessage}
                    style={{
                        display: 'flex',
                        gap: '1rem',
                        maxWidth: '1000px',
                        margin: '0 auto'
                    }}
                >
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        style={{
                            flex: 1,
                            padding: '1rem 1.5rem',
                            borderRadius: '1.5rem',
                            background: 'rgba(15, 23, 42, 0.6)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#f1f5f9',
                            outline: 'none',
                            fontSize: '1rem'
                        }}
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="btn"
                        style={{
                            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                            color: 'white',
                            borderRadius: '1.5rem',
                            padding: '0 2rem',
                            border: 'none',
                            cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                            opacity: newMessage.trim() ? 1 : 0.7,
                            fontWeight: '600',
                            boxShadow: '0 4px 6px -1px rgba(139, 92, 246, 0.2)'
                        }}
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
}
