// This file contains all remaining page components in a consolidated format
// In production, these would be separate files

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ===== HOME PAGE =====
export function Home() {
    const { isAuthenticated, user, logout } = useAuth();

    return (
        <div style={{ minHeight: '100vh', background: 'var(--gradient-hero)' }}>
            <nav className="container flex justify-between items-center" style={{ padding: 'var(--spacing-lg) var(--spacing-xl)' }}>
                <h2 style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    🥗 AaharVerse
                </h2>
                <div className="flex gap-md">
                    {isAuthenticated ? (
                        <>
                            <Link to="/dietitians" className="btn btn-ghost">Find Dietitians</Link>
                            <Link to="/games" className="btn btn-ghost">Arcade</Link>
                            <Link to="/quizzes" className="btn btn-ghost">Quizzes</Link>
                            <Link to="/xp" className="btn btn-ghost">XP Dashboard</Link>
                            <Link to="/bookings" className="btn btn-ghost">My Bookings</Link>
                            {user?.role === 'admin' && <Link to="/admin" className="btn btn-ghost">Admin</Link>}
                            <button onClick={logout} className="btn btn-outline">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-ghost">Login</Link>
                            <Link to="/signup" className="btn btn-primary">Get Started</Link>
                        </>
                    )}
                </div>
            </nav>

            <div className="container text-center" style={{ padding: 'var(--spacing-2xl) var(--spacing-lg)' }}>
                <h1 style={{ fontSize: '3.5rem', marginBottom: 'var(--spacing-lg)' }}>
                    Your Personal <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Nutrition</span> Journey
                </h1>
                <p style={{ fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto var(--spacing-xl)' }} className="text-secondary">
                    Connect with certified dietitians, learn through gamified quizzes, and track your sustainability impact—all in one platform.
                </p>
                {!isAuthenticated && (
                    <div className="flex justify-center gap-md">
                        <Link to="/signup" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: 'var(--spacing-md) var(--spacing-xl)' }}>
                            Start Your Journey
                        </Link>
                        <Link to="/login" className="btn btn-outline" style={{ fontSize: '1.125rem', padding: 'var(--spacing-md) var(--spacing-xl)' }}>
                            Sign In
                        </Link>
                    </div>
                )}

                {/* Feature cards removed as requested */}
            </div>
        </div>
    );
}

export default Home;
