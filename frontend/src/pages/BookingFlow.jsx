import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function BookingFlow() {
    const [searchParams] = useSearchParams();
    const dietitianId = searchParams.get('dietitianId');
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [dietitian, setDietitian] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Booking State
    const [bookingType, setBookingType] = useState('consultation'); // 'consultation' or 'follow_up'
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState(null);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (!dietitianId) {
            navigate('/dietitians');
            return;
        }
        const fetchDietitian = async () => {
            try {
                const response = await api.get(`/dietitian/profile/${dietitianId}`);
                setDietitian(response.data.data);
                setLoading(false);
            } catch (err) {
                setError('Failed to load dietitian details');
                setLoading(false);
            }
        };
        fetchDietitian();
    }, [dietitianId, navigate]);

    const handleNext = () => setStep(prev => prev + 1);
    const handleBack = () => setStep(prev => prev - 1);

    const handleBook = async () => {
        try {
            setLoading(true);
            // 1. Create Booking
            const bookingRes = await api.post('/booking/create', {
                dietitian_id: dietitianId,
                booking_type: bookingType,
                scheduled_date: selectedDate,
                scheduled_time: {
                    start: selectedTime,
                    end: calculateEndTime(selectedTime)
                },
                notes
            });

            const { booking, sessionId } = bookingRes.data;

            // 2. Mock Payment Verification (In real app, redirect to Stripe)
            // For MVP, we simulate a successful payment immediately
            await api.post('/booking/verify-payment', {
                booking_id: booking._id,
                session_id: sessionId // In real flow, this comes from Stripe redirect
            });

            // 3. Redirect to Success/My Bookings
            navigate('/bookings');
        } catch (err) {
            console.error(err);
            setError('Booking failed. Please try again.');
            setLoading(false);
        }
    };

    const calculateEndTime = (startTime) => {
        // Simple 1 hour duration logic
        const [time, period] = startTime.split(' ');
        let [hours, minutes] = time.split(':');
        hours = parseInt(hours);

        if (hours === 12) hours = 0;
        if (period === 'PM') hours += 12;

        let endHours = hours + 1;
        let endPeriod = endHours >= 12 ? 'PM' : 'AM';

        if (endHours > 12) endHours -= 12;
        if (endHours === 0) endHours = 12;
        if (endHours === 12 && period === 'AM') endPeriod = 'PM'; // 11 AM -> 12 PM

        return `${endHours}:${minutes} ${endPeriod}`;
    };

    const timeSlots = [
        '09:00 AM', '10:00 AM', '11:00 AM',
        '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
    ];

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;
    if (error) return <div className="error-container">{error}</div>;

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg-primary)',
            backgroundImage: `radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.1) 0%, transparent 50%)`,
            padding: '2rem',
            fontFamily: "'Inter', sans-serif"
        }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                {/* Progress Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem', position: 'relative' }}>
                    <div style={{
                        position: 'absolute', top: '50%', left: 0, right: 0, height: '2px', background: 'rgba(255,255,255,0.1)', zIndex: 0
                    }} />
                    {[1, 2, 3].map(s => (
                        <div key={s} style={{
                            width: '40px', height: '40px', borderRadius: '50%',
                            background: step >= s ? '#10b981' : '#1e293b',
                            color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 'bold', zIndex: 1, border: step >= s ? 'none' : '1px solid rgba(255,255,255,0.2)',
                            transition: 'all 0.3s'
                        }}>
                            {s}
                        </div>
                    ))}
                </div>

                <div style={{
                    background: 'rgba(30, 41, 59, 0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '1.5rem',
                    padding: '2.5rem'
                }}>
                    {/* Step 1: Service Selection */}
                    {step === 1 && (
                        <div>
                            <h2 style={{ color: '#f1f5f9', marginBottom: '2rem', textAlign: 'center' }}>Select Service</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div
                                    onClick={() => setBookingType('consultation')}
                                    style={{
                                        padding: '2rem',
                                        borderRadius: '1rem',
                                        background: bookingType === 'consultation' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.03)',
                                        border: bookingType === 'consultation' ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                                        cursor: 'pointer',
                                        textAlign: 'center',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📹</div>
                                    <h3 style={{ color: '#f1f5f9', marginBottom: '0.5rem' }}>Video Consultation</h3>
                                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>60 mins • Comprehensive assessment</p>
                                    <div style={{ marginTop: '1rem', color: '#10b981', fontWeight: 'bold', fontSize: '1.2rem' }}>
                                        ₹{dietitian.fees?.consultation}
                                    </div>
                                </div>

                                <div
                                    onClick={() => setBookingType('follow_up')}
                                    style={{
                                        padding: '2rem',
                                        borderRadius: '1rem',
                                        background: bookingType === 'follow_up' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.03)',
                                        border: bookingType === 'follow_up' ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                                        cursor: 'pointer',
                                        textAlign: 'center',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
                                    <h3 style={{ color: '#f1f5f9', marginBottom: '0.5rem' }}>Follow-up Chat</h3>
                                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>30 mins • Progress check</p>
                                    <div style={{ marginTop: '1rem', color: '#10b981', fontWeight: 'bold', fontSize: '1.2rem' }}>
                                        ₹{dietitian.fees?.follow_up}
                                    </div>
                                </div>
                            </div>
                            <button onClick={handleNext} className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem' }}>
                                Continue
                            </button>
                        </div>
                    )}

                    {/* Step 2: Scheduling */}
                    {step === 2 && (
                        <div>
                            <h2 style={{ color: '#f1f5f9', marginBottom: '2rem', textAlign: 'center' }}>Select Date & Time</h2>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', color: '#94a3b8', marginBottom: '0.5rem' }}>Date</label>
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    style={{
                                        width: '100%', padding: '1rem', borderRadius: '0.5rem',
                                        background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)',
                                        color: 'white', fontSize: '1rem'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', color: '#94a3b8', marginBottom: '0.5rem' }}>Time Slot</label>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '1rem' }}>
                                    {timeSlots.map(time => (
                                        <button
                                            key={time}
                                            onClick={() => setSelectedTime(time)}
                                            style={{
                                                padding: '0.75rem', borderRadius: '0.5rem',
                                                background: selectedTime === time ? '#10b981' : 'rgba(255,255,255,0.05)',
                                                color: selectedTime === time ? 'white' : '#f1f5f9',
                                                border: 'none', cursor: 'pointer', fontWeight: '600'
                                            }}
                                        >
                                            {time}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', color: '#94a3b8', marginBottom: '0.5rem' }}>Notes (Optional)</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Any specific concerns?"
                                    style={{
                                        width: '100%', padding: '1rem', borderRadius: '0.5rem',
                                        background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)',
                                        color: 'white', minHeight: '100px'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button onClick={handleBack} className="btn btn-ghost" style={{ flex: 1 }}>Back</button>
                                <button
                                    onClick={handleNext}
                                    disabled={!selectedDate || !selectedTime}
                                    className="btn btn-primary"
                                    style={{ flex: 1, opacity: (!selectedDate || !selectedTime) ? 0.5 : 1 }}
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Payment */}
                    {step === 3 && (
                        <div>
                            <h2 style={{ color: '#f1f5f9', marginBottom: '2rem', textAlign: 'center' }}>Confirm Booking</h2>

                            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '1rem', marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: '#94a3b8' }}>Dietitian</span>
                                    <span style={{ color: '#f1f5f9', fontWeight: '600' }}>{dietitian.user_id?.name}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: '#94a3b8' }}>Service</span>
                                    <span style={{ color: '#f1f5f9' }}>{bookingType === 'consultation' ? 'Video Consultation' : 'Follow-up Chat'}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: '#94a3b8' }}>Date & Time</span>
                                    <span style={{ color: '#f1f5f9' }}>{selectedDate} • {selectedTime}</span>
                                </div>
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '1rem 0' }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem' }}>
                                    <span style={{ color: '#f1f5f9' }}>Total Amount</span>
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>
                                        ₹{bookingType === 'consultation' ? dietitian.fees?.consultation : dietitian.fees?.follow_up}
                                    </span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button onClick={handleBack} className="btn btn-ghost" style={{ flex: 1 }}>Back</button>
                                <button onClick={handleBook} className="btn btn-primary" style={{ flex: 2, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                                    Pay & Book
                                </button>
                            </div>
                            <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem', marginTop: '1rem' }}>
                                * This is a mock payment for the MVP demo.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
