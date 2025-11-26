import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/booking/my-bookings`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBookings(response.data.data || []);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'confirmed': '#10b981',
            'pending': '#f59e0b',
            'completed': '#8b5cf6',
            'cancelled': '#ef4444'
        };
        return colors[status] || '#6b7280';
    };

    const getPaymentStatusColor = (status) => {
        const colors = {
            'paid': '#10b981',
            'pending': '#f59e0b',
            'failed': '#ef4444'
        };
        return colors[status] || '#6b7280';
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not scheduled';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatTime = (time) => {
        if (!time) return 'Not specified';
        if (typeof time === 'object') {
            return `${time.start || ''} - ${time.end || ''}`;
        }
        return time;
    };

    if (loading) {
        return (
            <div className="container p-xl" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '4px solid rgba(139, 92, 246, 0.2)',
                    borderTopColor: '#8b5cf6',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg-primary)',
            backgroundImage: `
                radial-gradient(circle at 100% 0%, rgba(16, 185, 129, 0.08) 0%, transparent 25%),
                radial-gradient(circle at 0% 100%, rgba(139, 92, 246, 0.08) 0%, transparent 25%)
            `,
            fontFamily: "'Inter', sans-serif",
            padding: '2rem'
        }}>
            <div className="container">
                <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
                    <h1 style={{
                        fontSize: '3rem',
                        fontWeight: '800',
                        marginBottom: '1rem',
                        background: 'linear-gradient(135deg, #34d399 0%, #8b5cf6 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
                    }}>
                        My Bookings
                    </h1>
                    <p style={{
                        color: '#94a3b8',
                        fontSize: '1.1rem',
                        maxWidth: '600px',
                        margin: '0 auto'
                    }}>
                        Manage your upcoming consultations and track your wellness journey
                    </p>
                </div>

                {error && (
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        borderRadius: '1rem',
                        color: '#ef4444',
                        marginBottom: '2rem',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                {bookings.length === 0 ? (
                    <div style={{
                        background: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        borderRadius: '1.5rem',
                        padding: '4rem 2rem',
                        textAlign: 'center',
                        maxWidth: '600px',
                        margin: '0 auto'
                    }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1.5rem', opacity: '0.8' }}>📅</div>
                        <h3 style={{ color: '#f1f5f9', marginBottom: '1rem', fontSize: '1.5rem' }}>No bookings yet</h3>
                        <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>Start your journey by finding the perfect dietitian for you</p>
                        <button
                            onClick={() => navigate('/search')}
                            className="btn"
                            style={{
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                padding: '0.75rem 2rem',
                                borderRadius: '1rem',
                                border: 'none',
                                fontSize: '1rem',
                                fontWeight: '600',
                                cursor: 'pointer',
                                boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)'
                            }}
                        >
                            Find Dietitians
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        {bookings.map((booking) => (
                            <div
                                key={booking._id}
                                style={{
                                    background: 'rgba(30, 41, 59, 0.6)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    borderRadius: '1.5rem',
                                    padding: '2rem',
                                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                                }}
                            >
                                {/* Header */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '1.5rem',
                                    flexWrap: 'wrap',
                                    gap: '1rem'
                                }}>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #334155 0%, #1e293b 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '1.5rem'
                                        }}>
                                            👤
                                        </div>
                                        <div>
                                            <h3 style={{
                                                fontSize: '1.25rem',
                                                fontWeight: '700',
                                                color: '#f1f5f9',
                                                marginBottom: '0.25rem'
                                            }}>
                                                {booking.dietitian_id?.name || booking.client_id?.name || 'Unknown'}
                                            </h3>
                                            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                                                {booking.dietitian_id?.email || booking.client_id?.email}
                                            </p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                                        <span style={{
                                            padding: '0.5rem 1rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.85rem',
                                            fontWeight: '600',
                                            background: `${getStatusColor(booking.status)}15`,
                                            color: getStatusColor(booking.status),
                                            textTransform: 'capitalize',
                                            border: `1px solid ${getStatusColor(booking.status)}30`
                                        }}>
                                            {booking.status}
                                        </span>
                                        <span style={{
                                            padding: '0.5rem 1rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.85rem',
                                            fontWeight: '600',
                                            background: `${getPaymentStatusColor(booking.payment_status)}15`,
                                            color: getPaymentStatusColor(booking.payment_status),
                                            textTransform: 'capitalize',
                                            border: `1px solid ${getPaymentStatusColor(booking.payment_status)}30`
                                        }}>
                                            {booking.payment_status}
                                        </span>
                                    </div>
                                </div>

                                {/* Details Grid */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                    gap: '1.5rem',
                                    marginBottom: '1.5rem',
                                    background: 'rgba(15, 23, 42, 0.3)',
                                    padding: '1.5rem',
                                    borderRadius: '1rem'
                                }}>
                                    <div>
                                        <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Type
                                        </div>
                                        <div style={{ fontWeight: '600', color: '#f1f5f9', textTransform: 'capitalize' }}>
                                            {booking.booking_type?.replace('_', ' ') || 'N/A'}
                                        </div>
                                    </div>
                                    <div>
                                        <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Date
                                        </div>
                                        <div style={{ fontWeight: '600', color: '#f1f5f9' }}>
                                            {formatDate(booking.scheduled_date)}
                                        </div>
                                    </div>
                                    <div>
                                        <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Time
                                        </div>
                                        <div style={{ fontWeight: '600', color: '#f1f5f9' }}>
                                            {formatTime(booking.scheduled_time)}
                                        </div>
                                    </div>
                                    <div>
                                        <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Amount
                                        </div>
                                        <div style={{ fontWeight: '700', color: '#10b981', fontSize: '1.25rem' }}>
                                            ₹{booking.amount?.toLocaleString('en-IN') || '0'}
                                        </div>
                                    </div>
                                </div>

                                {/* Diet Plan Section */}
                                {booking.plan_pdf?.uploadedAt ? (
                                    <div style={{
                                        background: 'rgba(16, 185, 129, 0.05)',
                                        padding: '1rem',
                                        borderRadius: '0.5rem',
                                        marginBottom: '1rem',
                                        border: '1px solid rgba(16, 185, 129, 0.1)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <span style={{ fontSize: '1.5rem' }}>📄</span>
                                            <div>
                                                <div style={{ color: '#10b981', fontWeight: '600' }}>Diet Plan Available</div>
                                                <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                                                    Uploaded on {formatDate(booking.plan_pdf.uploadedAt)}
                                                </div>
                                            </div>
                                        </div>
                                        <a
                                            href={`${API_URL.replace('/api', '')}/${booking.plan_pdf.path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn"
                                            style={{
                                                background: 'rgba(16, 185, 129, 0.1)',
                                                color: '#10b981',
                                                padding: '0.5rem 1rem',
                                                borderRadius: '0.5rem',
                                                textDecoration: 'none',
                                                fontSize: '0.9rem',
                                                fontWeight: '600'
                                            }}
                                        >
                                            Download
                                        </a>
                                    </div>
                                ) : (
                                    <div style={{ marginBottom: '1rem' }}>
                                        {/* Show Upload Button for Dietitians */}
                                        {localStorage.getItem('user') && JSON.parse(localStorage.getItem('user')).role === 'dietitian' && (
                                            <div style={{
                                                background: 'rgba(59, 130, 246, 0.05)',
                                                padding: '1.5rem',
                                                borderRadius: '1rem',
                                                border: '1px dashed rgba(59, 130, 246, 0.3)',
                                                textAlign: 'center'
                                            }}>
                                                <div style={{ marginBottom: '1rem', color: '#93c5fd' }}>Upload Diet Plan (PDF)</div>
                                                <input
                                                    type="file"
                                                    accept="application/pdf"
                                                    id={`file-${booking._id}`}
                                                    style={{ display: 'none' }}
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (!file) return;

                                                        const formData = new FormData();
                                                        formData.append('plan', file);

                                                        try {
                                                            const token = localStorage.getItem('token');
                                                            await axios.post(`${API_URL}/booking/${booking._id}/upload-plan`, formData, {
                                                                headers: {
                                                                    'Content-Type': 'multipart/form-data',
                                                                    Authorization: `Bearer ${token}`
                                                                }
                                                            });
                                                            // Refresh bookings
                                                            fetchBookings();
                                                            alert('Diet plan uploaded successfully!');
                                                        } catch (err) {
                                                            console.error(err);
                                                            alert('Failed to upload plan');
                                                        }
                                                    }}
                                                />
                                                <label
                                                    htmlFor={`file-${booking._id}`}
                                                    className="btn"
                                                    style={{
                                                        background: '#3b82f6',
                                                        color: 'white',
                                                        padding: '0.75rem 1.5rem',
                                                        borderRadius: '0.5rem',
                                                        cursor: 'pointer',
                                                        display: 'inline-block',
                                                        fontWeight: '600'
                                                    }}
                                                >
                                                    Select PDF
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Diet Plan */}
                                {booking.plan_pdf?.uploadedAt && (
                                    <div style={{
                                        background: 'rgba(16, 185, 129, 0.05)',
                                        padding: '1.25rem',
                                        borderRadius: '1rem',
                                        marginBottom: '1.5rem',
                                        border: '1px solid rgba(16, 185, 129, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem'
                                    }}>
                                        <div style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '10px',
                                            background: 'rgba(16, 185, 129, 0.1)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '1.25rem'
                                        }}>
                                            📄
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '600', color: '#10b981' }}>
                                                Diet Plan Available
                                            </div>
                                            <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                                                Uploaded on {formatDate(booking.plan_pdf.uploadedAt)}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Actions */}
                                <div style={{
                                    display: 'flex',
                                    gap: '1rem',
                                    flexWrap: 'wrap',
                                    paddingTop: '1.5rem',
                                    borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                                }}>
                                    <button
                                        onClick={() => navigate(`/booking/${booking._id}`)}
                                        className="btn"
                                        style={{
                                            background: 'transparent',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            color: '#f1f5f9',
                                            padding: '0.75rem 1.5rem',
                                            borderRadius: '0.75rem',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.borderColor = '#94a3b8'}
                                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                    >
                                        View Details
                                    </button>
                                    {booking.status === 'confirmed' && (
                                        <button
                                            onClick={() => navigate(`/messages/${booking._id}`)}
                                            className="btn"
                                            style={{
                                                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                                border: 'none',
                                                color: 'white',
                                                padding: '0.75rem 1.5rem',
                                                borderRadius: '0.75rem',
                                                cursor: 'pointer',
                                                fontWeight: '600',
                                                boxShadow: '0 4px 6px -1px rgba(139, 92, 246, 0.2)'
                                            }}
                                        >
                                            💬 Message
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyBookings;
