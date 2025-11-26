import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ClientOnboarding() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        goals: [],
        allergies: '',
        dietary_restrictions: [],
        cuisine_likes: '',
        cuisine_dislikes: '',
        cooking_skill: 'intermediate',
        budget_min: 1000,
        budget_max: 3000,
        preferred_languages: '',
        health_conditions: '',
        activity_level: 'moderately_active'
    });

    const goalOptions = [
        { value: 'weight_loss', label: 'Weight Loss' },
        { value: 'weight_gain', label: 'Weight Gain' },
        { value: 'muscle_building', label: 'Muscle Building' },
        { value: 'disease_management', label: 'Disease Management' },
        { value: 'general_wellness', label: 'General Wellness' },
        { value: 'sports_performance', label: 'Sports Performance' },
        { value: 'pregnancy_nutrition', label: 'Pregnancy Nutrition' },
        { value: 'child_nutrition', label: 'Child Nutrition' }
    ];

    const dietaryOptions = [
        { value: 'vegetarian', label: 'Vegetarian' },
        { value: 'vegan', label: 'Vegan' },
        { value: 'gluten_free', label: 'Gluten Free' },
        { value: 'dairy_free', label: 'Dairy Free' },
        { value: 'nut_free', label: 'Nut Free' },
        { value: 'halal', label: 'Halal' },
        { value: 'kosher', label: 'Kosher' },
        { value: 'low_carb', label: 'Low Carb' },
        { value: 'keto', label: 'Keto' },
        { value: 'paleo', label: 'Paleo' }
    ];

    const handleCheckbox = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: prev[field].includes(value)
                ? prev[field].filter(item => item !== value)
                : [...prev[field], value]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const preferences = {
                goals: formData.goals,
                allergies: formData.allergies.split(',').map(a => a.trim()).filter(Boolean),
                dietary_restrictions: formData.dietary_restrictions,
                cuisine_likes: formData.cuisine_likes.split(',').map(c => c.trim()).filter(Boolean),
                cuisine_dislikes: formData.cuisine_dislikes.split(',').map(c => c.trim()).filter(Boolean),
                cooking_skill: formData.cooking_skill,
                budget: {
                    min: parseInt(formData.budget_min),
                    max: parseInt(formData.budget_max)
                },
                preferred_languages: formData.preferred_languages.split(',').map(l => l.trim()).filter(Boolean),
                health_conditions: formData.health_conditions.split(',').map(h => h.trim()).filter(Boolean),
                activity_level: formData.activity_level
            };

            await axios.post(`${API_URL}/client/preferences`, preferences, {
                headers: { Authorization: `Bearer ${token}` }
            });

            navigate('/search');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save preferences');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container p-xl">
            <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h1 className="gradient-text">Client Onboarding</h1>
                <p className="text-secondary mb-lg">Tell us about your nutrition goals and preferences</p>

                {error && (
                    <div className="alert alert-error mb-md">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Goals */}
                    <div className="form-group mb-lg">
                        <label className="form-label">What are your nutrition goals? *</label>
                        <div className="checkbox-grid">
                            {goalOptions.map(option => (
                                <label key={option.value} className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={formData.goals.includes(option.value)}
                                        onChange={() => handleCheckbox('goals', option.value)}
                                    />
                                    <span>{option.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Dietary Restrictions */}
                    <div className="form-group mb-lg">
                        <label className="form-label">Dietary Restrictions</label>
                        <div className="checkbox-grid">
                            {dietaryOptions.map(option => (
                                <label key={option.value} className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={formData.dietary_restrictions.includes(option.value)}
                                        onChange={() => handleCheckbox('dietary_restrictions', option.value)}
                                    />
                                    <span>{option.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Allergies */}
                    <div className="form-group mb-md">
                        <label className="form-label">Allergies (comma-separated)</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., peanuts, shellfish, soy"
                            value={formData.allergies}
                            onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                        />
                    </div>

                    {/* Health Conditions */}
                    <div className="form-group mb-md">
                        <label className="form-label">Health Conditions (comma-separated)</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., Diabetes Type 2, Hypertension"
                            value={formData.health_conditions}
                            onChange={(e) => setFormData({ ...formData, health_conditions: e.target.value })}
                        />
                    </div>

                    {/* Activity Level */}
                    <div className="form-group mb-md">
                        <label className="form-label">Activity Level *</label>
                        <select
                            className="form-input"
                            value={formData.activity_level}
                            onChange={(e) => setFormData({ ...formData, activity_level: e.target.value })}
                            required
                        >
                            <option value="sedentary">Sedentary (little to no exercise)</option>
                            <option value="lightly_active">Lightly Active (1-3 days/week)</option>
                            <option value="moderately_active">Moderately Active (3-5 days/week)</option>
                            <option value="very_active">Very Active (6-7 days/week)</option>
                            <option value="extremely_active">Extremely Active (athlete/physical job)</option>
                        </select>
                    </div>

                    {/* Cooking Skill */}
                    <div className="form-group mb-md">
                        <label className="form-label">Cooking Skill Level *</label>
                        <select
                            className="form-input"
                            value={formData.cooking_skill}
                            onChange={(e) => setFormData({ ...formData, cooking_skill: e.target.value })}
                            required
                        >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                        </select>
                    </div>

                    {/* Budget */}
                    <div className="form-group mb-md">
                        <label className="form-label">Budget Range (₹) *</label>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="Min"
                                value={formData.budget_min}
                                onChange={(e) => setFormData({ ...formData, budget_min: e.target.value })}
                                min="0"
                                required
                            />
                            <span>to</span>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="Max"
                                value={formData.budget_max}
                                onChange={(e) => setFormData({ ...formData, budget_max: e.target.value })}
                                min="0"
                                required
                            />
                        </div>
                    </div>

                    {/* Cuisine Preferences */}
                    <div className="form-group mb-md">
                        <label className="form-label">Cuisines You Like (comma-separated)</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., Indian, Mediterranean, Italian"
                            value={formData.cuisine_likes}
                            onChange={(e) => setFormData({ ...formData, cuisine_likes: e.target.value })}
                        />
                    </div>

                    <div className="form-group mb-md">
                        <label className="form-label">Cuisines You Dislike (comma-separated)</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., Chinese, Mexican"
                            value={formData.cuisine_dislikes}
                            onChange={(e) => setFormData({ ...formData, cuisine_dislikes: e.target.value })}
                        />
                    </div>

                    {/* Languages */}
                    <div className="form-group mb-lg">
                        <label className="form-label">Preferred Languages (comma-separated)</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g., English, Hindi, Tamil"
                            value={formData.preferred_languages}
                            onChange={(e) => setFormData({ ...formData, preferred_languages: e.target.value })}
                        />
                    </div>

                    {/* Submit Button */}
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => navigate(-1)}
                            disabled={loading}
                        >
                            Back
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading || formData.goals.length === 0}
                        >
                            {loading ? 'Saving...' : 'Save Preferences & Find Dietitians'}
                        </button>
                    </div>
                </form>
            </div>

            <style jsx>{`
                .checkbox-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 0.75rem;
                }

                .checkbox-label {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 0.5rem;
                    transition: background-color 0.2s;
                }

                .checkbox-label:hover {
                    background-color: rgba(16, 185, 129, 0.1);
                }

                .checkbox-label input[type="checkbox"] {
                    width: 18px;
                    height: 18px;
                    cursor: pointer;
                }

                .form-group {
                    margin-bottom: 1.5rem;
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
                    transition: all 0.3s;
                }

                .form-input:focus {
                    outline: none;
                    border-color: var(--primary);
                    background: rgba(255, 255, 255, 0.08);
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
