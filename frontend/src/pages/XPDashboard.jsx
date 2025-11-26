import React, { useState, useEffect } from 'react';
import axios from 'axios';

const GAMIFICATION_URL = import.meta.env.VITE_GAMIFICATION_URL || 'http://localhost:8000/api';

export default function XPDashboard() {
    const [userXP, setUserXP] = useState(null);
    const [leaderboard, setLeaderboard] = useState([]);
    const [allBadges, setAllBadges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [xpRes, leaderboardRes, badgesRes] = await Promise.all([
                axios.get(`${GAMIFICATION_URL}/xp/user/`, { headers }),
                axios.get(`${GAMIFICATION_URL}/xp/leaderboard/`, { headers }),
                axios.get(`${GAMIFICATION_URL}/xp/badges/all/`, { headers })
            ]);

            setUserXP(xpRes.data.user_xp);
            setLeaderboard(leaderboardRes.data.leaderboard || []);
            setAllBadges(badgesRes.data.badges || []);
        } catch (err) {
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container p-xl flex items-center justify-center" style={{ minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    const level = userXP?.level || 0;
    const totalXP = userXP?.total_xp || 0;
    const nextLevelXP = (level + 1) * 100;
    const currentLevelXP = level * 100;
    const progressToNextLevel = ((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;

    return (
        <div className="container p-xl">
            <h1 className="gradient-text mb-md">XP Dashboard</h1>
            <p className="text-secondary mb-lg">Track your progress and achievements</p>

            {error && <div className="alert alert-error mb-md">{error}</div>}

            {/* XP Overview */}
            <div className="grid grid-2 mb-lg">
                {/* Level Card */}
                <div className="card" style={{ padding: '2rem', textAlign: 'center', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(139, 92, 246, 0.1))' }}>
                    <div style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem' }}>Current Level</div>
                    <div style={{ fontSize: '5rem', fontWeight: 'bold', background: 'linear-gradient(90deg, #10b981, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: '1' }}>
                        {level}
                    </div>
                    <div style={{ marginTop: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                            <span>{totalXP} XP</span>
                            <span>{nextLevelXP} XP</span>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '1rem', height: '12px', overflow: 'hidden' }}>
                            <div style={{ background: 'linear-gradient(90deg, #10b981, #8b5cf6)', height: '100%', width: `${progressToNextLevel}%`, transition: 'width 0.5s' }}></div>
                        </div>
                        <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
                            {Math.round(progressToNextLevel)}% to Level {level + 1}
                        </div>
                    </div>
                </div>

                {/* Stats Card */}
                <div className="card" style={{ padding: '2rem' }}>
                    <h3 className="mb-md">Statistics</h3>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem' }}>
                            <span>🎯 Quizzes Completed</span>
                            <span style={{ fontWeight: 'bold', color: '#10b981' }}>{userXP?.quizzes_completed || 0}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '0.5rem' }}>
                            <span>🌍 Eco Actions</span>
                            <span style={{ fontWeight: 'bold', color: '#8b5cf6' }}>{userXP?.eco_actions_completed || 0}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '0.5rem' }}>
                            <span>🔥 Streak Days</span>
                            <span style={{ fontWeight: 'bold', color: '#f59e0b' }}>{userXP?.streak_days || 0}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem' }}>
                            <span>🏆 Badges Earned</span>
                            <span style={{ fontWeight: 'bold', color: '#3b82f6' }}>{userXP?.badges?.length || 0}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Badges Section */}
            <div className="card mb-lg" style={{ padding: '2rem' }}>
                <h2 className="mb-md">🏆 Badges</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                    {allBadges.map(badge => {
                        const isUnlocked = userXP?.badges?.includes(badge.name);
                        return (
                            <div
                                key={badge.name}
                                className="card"
                                style={{
                                    padding: '1.5rem',
                                    textAlign: 'center',
                                    opacity: isUnlocked ? 1 : 0.4,
                                    background: isUnlocked ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.05)',
                                    border: isUnlocked ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.1)',
                                    position: 'relative'
                                }}
                            >
                                {isUnlocked && (
                                    <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', fontSize: '1.5rem' }}>✓</div>
                                )}
                                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{badge.icon || '🏅'}</div>
                                <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{badge.name}</div>
                                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem' }}>
                                    {badge.description}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#10b981' }}>
                                    {badge.xp_required} XP required
                                </div>
                            </div>
                        );
                    })}
                </div>
                {allBadges.length === 0 && (
                    <div className="text-center p-lg text-secondary">
                        No badges available yet
                    </div>
                )}
            </div>

            {/* Leaderboard */}
            <div className="card" style={{ padding: '2rem' }}>
                <h2 className="mb-md">🏅 Leaderboard</h2>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Rank</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>User</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Level</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Total XP</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Badges</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaderboard.map((entry, index) => {
                                const isCurrentUser = entry.user_id === userXP?.user_id;
                                return (
                                    <tr
                                        key={entry.user_id}
                                        style={{
                                            borderBottom: '1px solid rgba(255,255,255,0.05)',
                                            background: isCurrentUser ? 'rgba(16, 185, 129, 0.1)' : 'transparent'
                                        }}
                                    >
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                fontSize: '1.5rem',
                                                fontWeight: 'bold',
                                                color: index === 0 ? '#f59e0b' : index === 1 ? '#9ca3af' : index === 2 ? '#cd7f32' : 'inherit'
                                            }}>
                                                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', fontWeight: isCurrentUser ? 'bold' : 'normal' }}>
                                            {entry.user_id?.substring(0, 8)}... {isCurrentUser && '(You)'}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <span className="badge" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' }}>
                                                Level {entry.level}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: '#10b981' }}>
                                            {entry.total_xp.toLocaleString()} XP
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            🏆 {entry.badges?.length || 0}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {leaderboard.length === 0 && (
                    <div className="text-center p-lg text-secondary">
                        No leaderboard data available
                    </div>
                )}
            </div>

            <style jsx>{`
                .grid-2 {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 1.5rem;
                }
                .badge {
                    padding: 0.25rem 0.75rem;
                    border-radius: 1rem;
                    font-size: 0.85rem;
                }
                .alert-error {
                    padding: 1rem;
                    background: rgba(239, 68, 68, 0.1);
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    border-radius: 0.5rem;
                    color: #ef4444;
                }
            `}</style>
        </div>
    );
}
