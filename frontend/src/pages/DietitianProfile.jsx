import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function DietitianProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [dietitian, setDietitian] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get(`/dietitian/profile/${id}`);
                setDietitian(response.data.data);
                setLoading(false);
            } catch (err) {
                setError('Failed to load profile');
                setLoading(false);
            }
        };
        fetchProfile();
    }, [id]);

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
            <div className="spinner"></div>
        </div>
    );

    if (error || !dietitian) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', color: 'var(--error)' }}>
            {error || 'Dietitian not found'}
        </div>
    );

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg-primary)',
            backgroundImage: `
                radial-gradient(circle at 100% 0%, rgba(16, 185, 129, 0.08) 0%, transparent 25%),
                radial-gradient(circle at 0% 100%, rgba(139, 92, 246, 0.08) 0%, transparent 25%)
            `,
            fontFamily: "'Inter', sans-serif",
            paddingBottom: '4rem'
        }}>
            {/* Header / Back Button */}
            <div className="container" style={{ padding: '2rem' }}>
                <button
                    onClick={() => navigate('/dietitians')}
                    className="btn btn-ghost"
                    style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    ← Back to Search
                </button>

                <div style={{
                    background: 'rgba(30, 41, 59, 0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '1.5rem',
                    padding: '3rem',
                    display: 'grid',
                    gridTemplateColumns: '1fr 350px',
                    gap: '4rem'
                }}>
                    {/* Left Column: Info */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div style={{
                                width: '100px',
                                height: '100px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2.5rem',
                                color: 'white',
                                fontWeight: 'bold',
                                boxShadow: '0 10px 20px rgba(16, 185, 129, 0.2)'
                            }}>
                                {dietitian.user_id?.name?.charAt(0)}
                            </div>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: '#f1f5f9' }}>
                                    {dietitian.user_id?.name}
                                </h1>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <span style={{
                                        background: 'rgba(245, 158, 11, 0.1)',
                                        color: '#f59e0b',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '1rem',
                                        fontSize: '0.9rem',
                                        fontWeight: '600'
                                    }}>
                                        ★ {dietitian.rating?.average?.toFixed(1) || 'New'}
                                    </span>
                                    <span style={{ color: '#94a3b8' }}>
                                        {dietitian.rating?.count || 0} reviews
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '2.5rem' }}>
                            <h3 style={{ color: '#f1f5f9', marginBottom: '1rem', fontSize: '1.25rem' }}>About</h3>
                            <p style={{ color: '#94a3b8', lineHeight: '1.8', fontSize: '1.05rem' }}>
                                {dietitian.bio}
                            </p>
                        </div>

                        <div style={{ marginBottom: '2.5rem' }}>
                            <h3 style={{ color: '#f1f5f9', marginBottom: '1rem', fontSize: '1.25rem' }}>Specializations</h3>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                {dietitian.specialization?.map(spec => (
                                    <span key={spec} style={{
                                        padding: '0.5rem 1rem',
                                        borderRadius: '1rem',
                                        background: 'rgba(139, 92, 246, 0.1)',
                                        color: '#a78bfa',
                                        fontSize: '0.9rem',
                                        border: '1px solid rgba(139, 92, 246, 0.2)',
                                        textTransform: 'capitalize'
                                    }}>
                                        {spec.replace(/_/g, ' ')}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.5rem', borderRadius: '1rem' }}>
                                <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Experience</div>
                                <div style={{ fontSize: '1.5rem', color: '#f1f5f9', fontWeight: '600' }}>
                                    {dietitian.years_experience}+ Years
                                </div>
                            </div>
                            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.5rem', borderRadius: '1rem' }}>
                                <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Clients</div>
                                <div style={{ fontSize: '1.5rem', color: '#f1f5f9', fontWeight: '600' }}>
                                    {dietitian.total_clients}+ Happy Clients
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Booking Card */}
                    <div>
                        <div style={{
                            background: 'rgba(15, 23, 42, 0.6)',
                            padding: '2rem',
                            borderRadius: '1.5rem',
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            position: 'sticky',
                            top: '2rem'
                        }}>
                            <h3 style={{ color: '#f1f5f9', marginBottom: '1.5rem', fontSize: '1.25rem' }}>Consultation Fee</h3>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <span style={{ color: '#94a3b8' }}>Video Consultation</span>
                                <span style={{ color: '#10b981', fontWeight: '600', fontSize: '1.25rem' }}>₹{dietitian.fees?.consultation}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <span style={{ color: '#94a3b8' }}>Chat Consultation</span>
                                <span style={{ color: '#10b981', fontWeight: '600', fontSize: '1.25rem' }}>₹{Math.round(dietitian.fees?.consultation * 0.6)}</span>
                            </div>

                            <button
                                onClick={() => navigate(`/booking/flow?dietitianId=${dietitian._id}`)}
                                className="btn"
                                style={{
                                    width: '100%',
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    color: 'white',
                                    padding: '1rem',
                                    borderRadius: '1rem',
                                    fontWeight: '600',
                                    fontSize: '1.1rem',
                                    border: 'none',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                                    marginBottom: '1rem'
                                }}
                            >
                                Book Consultation
                            </button>

                            <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                                100% Secure Payment • Instant Confirmation
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
