import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DietitianVerification() {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        bio: '',
        specialization: [],
        years_experience: '',
        consultation_fee: '',
        veg_only: false
    });
    const [files, setFiles] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (user?.dietitian_profile) {
            const p = user.dietitian_profile;
            setForm({
                bio: p.bio || '',
                specialization: p.specialization || [],
                years_experience: p.years_experience || '',
                consultation_fee: p.fees?.consultation || '',
                veg_only: !!p.veg_only
            });
        }
    }, [user]);

    const specializations = [
        'weight_loss', 'weight_gain', 'diabetes', 'heart_health', 'sports_nutrition',
        'pregnancy', 'pediatric', 'geriatric', 'digestive_health', 'vegetarian_vegan', 'general_wellness'
    ];

    const handleFileChange = (e) => {
        setFiles(Array.from(e.target.files));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage(null);

        try {
            // 1) Update profile (JSON)
            const profilePayload = {
                bio: form.bio,
                specialization: form.specialization,
                years_experience: form.years_experience,
                fees: { consultation: form.consultation_fee },
                veg_only: form.veg_only
            };

            await api.post('/dietitian/profile', profilePayload);

            // 2) Upload certificates (if any)
            if (files.length > 0) {
                const fd = new FormData();
                files.forEach((f) => fd.append('certificates', f));
                await api.post('/dietitian/certificates', fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            setMessage({ type: 'success', text: 'Profile submitted — awaiting admin verification.' });

            // Optionally refresh user profile from server
            try {
                const res = await api.get('/auth/me');
                updateUser(res.data.user);
            } catch (err) {
                // ignore refresh error
            }

            // Redirect to dietitian dashboard after short delay
            setTimeout(() => navigate('/dietitian'), 1500);
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Submission failed' });
        } finally {
            setSubmitting(false);
        }
    };

    const toggleSpecialization = (spec) => {
        setForm((prev) => {
            const exists = prev.specialization.includes(spec);
            return {
                ...prev,
                specialization: exists ? prev.specialization.filter(s => s !== spec) : [...prev.specialization, spec]
            };
        });
    };

    return (
        <div className="container p-xl">
            <h1 className="mb-md">Dietitian Verification & Credentials</h1>
            <p className="text-secondary mb-lg">Complete your profile and upload certificates for admin review.</p>

            {message && (
                <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'} mb-md`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                        <label className="form-label">Name</label>
                        <input className="form-input" value={user?.name || ''} readOnly />
                    </div>
                    <div>
                        <label className="form-label">Years of Experience</label>
                        <input
                            type="number"
                            className="form-input"
                            value={form.years_experience}
                            onChange={(e) => setForm(prev => ({ ...prev, years_experience: e.target.value }))}
                        />
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Short Bio</label>
                        <textarea
                            className="form-input"
                            rows={5}
                            value={form.bio}
                            onChange={(e) => setForm(prev => ({ ...prev, bio: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="form-label">Consultation Fee (₹)</label>
                        <input
                            type="number"
                            className="form-input"
                            value={form.consultation_fee}
                            onChange={(e) => setForm(prev => ({ ...prev, consultation_fee: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="form-label">Vegetarian Only</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                checked={form.veg_only}
                                onChange={(e) => setForm(prev => ({ ...prev, veg_only: e.target.checked }))}
                            />
                            <span className="text-secondary">Enable vegetarian/vegan-only flag</span>
                        </div>
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Specializations</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {specializations.map(spec => (
                                <button
                                    type="button"
                                    key={spec}
                                    onClick={() => toggleSpecialization(spec)}
                                    className={`badge ${form.specialization.includes(spec) ? 'badge-selected' : ''}`}
                                >
                                    {spec.replace(/_/g, ' ')}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Upload Certificates (PDF, JPG, PNG)</label>
                        <input type="file" multiple accept="image/*,.pdf" onChange={handleFileChange} />

                        {files.length > 0 && (
                            <div style={{ marginTop: '0.75rem' }}>
                                <strong>Selected files:</strong>
                                <ul>
                                    {files.map((f, i) => <li key={i}>{f.name} • {Math.round(f.size / 1024)} KB</li>)}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit for Verification'}</button>
                    <button type="button" className="btn btn-outline" onClick={() => navigate('/')}>Cancel</button>
                </div>
            </form>

            <style jsx>{`
                .badge {
                    padding: 0.35rem 0.65rem;
                    border-radius: 999px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.06);
                    cursor: pointer;
                }
                .badge-selected {
                    background: rgba(16,185,129,0.15);
                    border-color: rgba(16,185,129,0.3);
                    color: #10b981;
                }
                .alert-success { padding: 1rem; background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.2); color: #047857; border-radius: 0.5rem }
                .alert-error { padding: 1rem; background: rgba(239,68,68,0.06); border: 1px solid rgba(239,68,68,0.16); color: #b91c1c; border-radius: 0.5rem }
            `}</style>
        </div>
    );
}
