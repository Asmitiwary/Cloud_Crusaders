import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function DietitianSearch() {
    const navigate = useNavigate();
    const [dietitians, setDietitians] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({
        specialization: '',
        veg_only: false,
        min_fee: '',
        max_fee: ''
    });

    useEffect(() => {
        fetchDietitians();
    }, []);

    const fetchDietitians = async () => {
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams();
            if (filters.specialization) params.append('specialization', filters.specialization);
            if (filters.veg_only) params.append('veg_only', 'true');
            if (filters.min_fee) params.append('min_fee', filters.min_fee);
            if (filters.max_fee) params.append('max_fee', filters.max_fee);

            const response = await axios.get(`${API_URL}/dietitian/search?${params}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDietitians(response.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load dietitians');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const applyFilters = () => {
        setLoading(true);
        fetchDietitians();
    };

    const clearFilters = () => {
        setFilters({ specialization: '', veg_only: false, min_fee: '', max_fee: '' });
        setLoading(true);
        setTimeout(() => fetchDietitians(), 100);
    };

    if (loading) {
        return (
            <div className="container p-xl flex items-center justify-center" style={{ minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="container p-xl">
            <h1 className="gradient-text mb-md">Find Your Perfect Dietitian</h1>
            <p className="text-secondary mb-lg">Browse certified nutrition experts tailored to your needs</p>

            {error && <div className="alert alert-error mb-md">{error}</div>}

            {/* Filters */}
            <div className="card mb-lg" style={{ padding: '1.5rem' }}>
                <h3 className="mb-md">Filters</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div>
                        <label className="form-label">Specialization</label>
                        <select
                            className="form-input"
                            value={filters.specialization}
                            onChange={(e) => handleFilterChange('specialization', e.target.value)}
                        >
                            <option value="">All Specializations</option>
                            <option value="weight_loss">Weight Loss</option>
                            <option value="weight_gain">Weight Gain</option>
                            <option value="diabetes">Diabetes</option>
                            <option value="heart_health">Heart Health</option>
                            <option value="sports_nutrition">Sports Nutrition</option>
                            <option value="pregnancy">Pregnancy</option>
                            <option value="pediatric">Pediatric</option>
                            <option value="geriatric">Geriatric</option>
                            <option value="digestive_health">Digestive Health</option>
                            <option value="vegetarian_vegan">Vegetarian/Vegan</option>
                            <option value="general_wellness">General Wellness</option>
                        </select>
                    </div>
                    <div>
                        <label className="form-label">Min Fee (₹)</label>
                        <input
                            type="number"
                            className="form-input"
                            placeholder="Min"
                            value={filters.min_fee}
                            onChange={(e) => handleFilterChange('min_fee', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="form-label">Max Fee (₹)</label>
                        <input
                            type="number"
                            className="form-input"
                            placeholder="Max"
                            value={filters.max_fee}
                            onChange={(e) => handleFilterChange('max_fee', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="checkbox-label" style={{ marginTop: '1.8rem' }}>
                            <input
                                type="checkbox"
                                checked={filters.veg_only}
                                onChange={(e) => handleFilterChange('veg_only', e.target.checked)}
                            />
                            <span>Vegetarian Only</span>
                        </label>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button onClick={applyFilters} className="btn btn-primary">Apply Filters</button>
                    <button onClick={clearFilters} className="btn btn-outline">Clear</button>
                </div>
            </div>

            {/* Dietitian Grid */}
            {dietitians.length === 0 ? (
                <div className="text-center p-xl">
                    <h3>No dietitians found</h3>
                    <p className="text-secondary">Try adjusting your filters</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {dietitians.map(dietitian => (
                        <div key={dietitian._id} className="card card-hover" style={{ padding: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                <div>
                                    <h3 style={{ marginBottom: '0.25rem' }}>{dietitian.user_id?.name || 'Dietitian'}</h3>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span style={{ color: '#f59e0b' }}>★ {dietitian.rating?.average?.toFixed(1) || '0.0'}</span>
                                        <span className="text-secondary">({dietitian.rating?.count || 0} reviews)</span>
                                    </div>
                                </div>
                                {dietitian.veg_only && (
                                    <span className="badge badge-success">🌱 Veg Only</span>
                                )}
                            </div>

                            <p className="text-secondary mb-md" style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>
                                {dietitian.bio?.substring(0, 120)}...
                            </p>

                            <div className="mb-md">
                                <div className="text-secondary mb-xs" style={{ fontSize: '0.85rem' }}>Specializations:</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {dietitian.specialization?.slice(0, 3).map(spec => (
                                        <span key={spec} className="badge">
                                            {spec.replace(/_/g, ' ')}
                                        </span>
                                    ))}
                                    {dietitian.specialization?.length > 3 && (
                                        <span className="badge">+{dietitian.specialization.length - 3} more</span>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                <div>
                                    <div className="text-secondary" style={{ fontSize: '0.85rem' }}>Consultation Fee</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#10b981' }}>
                                        ₹{dietitian.fees?.consultation}
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigate(`/dietitian/${dietitian.user_id?._id || dietitian._id}`)}
                                    className="btn btn-primary"
                                >
                                    View Profile
                                </button>
                            </div>

                            <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
                                {dietitian.years_experience} years exp • {dietitian.total_clients} clients
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style jsx>{`
                .badge {
                    padding: 0.25rem 0.75rem;
                    border-radius: 1rem;
                    background: rgba(16, 185, 129, 0.1);
                    color: #10b981;
                    font-size: 0.85rem;
                    text-transform: capitalize;
                }
                .badge-success {
                    background: rgba(16, 185, 129, 0.2);
                    color: #10b981;
                }
                .card-hover {
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .card-hover:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 24px rgba(16, 185, 129, 0.2);
                }
                .checkbox-label {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    cursor: pointer;
                }
                .checkbox-label input[type="checkbox"] {
                    width: 18px;
                    height: 18px;
                    cursor: pointer;
                }
                .form-label {
                    display: block;
                    margin-bottom: 0.5rem;
                    font-weight: 500;
                    color: var(--text-primary);
                }
                .form-input {
                    width: 100%;
                    padding: 0.75rem;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 0.5rem;
                    background: rgba(255, 255, 255, 0.05);
                    color: var(--text-primary);
                    font-size: 1rem;
                }
                .form-input:focus {
                    outline: none;
                    border-color: var(--primary);
                }
                .form-input option {
                    background: #1e293b;
                    color: #ffffff;
                    padding: 0.5rem;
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
