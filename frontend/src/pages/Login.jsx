import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.message);
        }
        setLoading(false);
    };

    return (
        <div className="flex items-center justify-center" style={{ minHeight: '100vh', background: 'var(--gradient-hero)' }}>
            <div className="card card-glass" style={{ maxWidth: '450px', width: '100%', margin: 'var(--spacing-lg)' }}>
                <div className="text-center mb-xl">
                    <h1 style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        🥗 AaharVerse
                    </h1>
                    <p className="text-secondary">Welcome back! Log in to your account</p>
                </div>

                {error && (
                    <div className="badge badge-error mb-lg" style={{ width: '100%', padding: 'var(--spacing-md)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="your@email.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>
                </form>

                <p className="text-center mt-lg text-secondary">
                    Don't have an account?{' '}
                    <Link to="/signup" className="text-primary">
                        Sign up
                    </Link>
                </p>

                <div className="mt-lg p-md" style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                    <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-sm)' }}>
                        <strong>Demo Accounts:</strong>
                    </p>
                    <p style={{ fontSize: '0.875rem', marginBottom: '0' }}>
                        Client: amit.verma@client.com / password123<br />
                        Dietitian: rajesh.kumar@dietitian.com / password123<br />
                        Admin: admin@aaharverse.co / admin123
                    </p>
                </div>
            </div>
        </div>
    );
}
