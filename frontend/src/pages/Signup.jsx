import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'client',
        vegetarian_mode: false,
        phone: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await register(formData);

        if (result.success) {
            if (formData.role === 'client') {
                navigate('/onboarding');
            } else if (formData.role === 'dietitian') {
                navigate('/dietitian/verify');
            } else {
                navigate('/');
            }
        } else {
            setError(result.message);
        }
        setLoading(false);
    };

    return (
        <div className="flex items-center justify-center" style={{ minHeight: '100vh', background: 'var(--gradient-hero)', padding: 'var(--spacing-xl) 0' }}>
            <div className="card card-glass" style={{ maxWidth: '500px', width: '100%', margin: 'var(--spacing-lg)' }}>
                <div className="text-center mb-xl">
                    <h1 style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Join AaharVerse
                    </h1>
                    <p className="text-secondary">Create your account and start your wellness journey</p>
                </div>

                {error && (
                    <div className="badge badge-error mb-lg" style={{ width: '100%', padding: 'var(--spacing-md)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            className="form-input"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="John Doe"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            name="email"
                            className="form-input"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="your@email.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Phone</label>
                        <input
                            type="tel"
                            name="phone"
                            className="form-input"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+91-9876543210"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="form-input"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength={6}
                            placeholder="••••••••"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">I am a...</label>
                        <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                            <option value="client">Client (looking for a dietitian)</option>
                            <option value="dietitian">Dietitian (offering services)</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="flex items-center gap-sm" style={{ cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                name="vegetarian_mode"
                                checked={formData.vegetarian_mode}
                                onChange={handleChange}
                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                            />
                            <span className="form-label" style={{ marginBottom: 0 }}>
                                🌱 Vegetarian Mode (Show only vegetarian-friendly options)
                            </span>
                        </label>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <p className="text-center mt-lg text-secondary">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
