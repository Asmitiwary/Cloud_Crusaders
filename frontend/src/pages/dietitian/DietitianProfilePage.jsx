import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DietitianLayout from '../../components/dietitian/DietitianLayout';

const DietitianProfilePage = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        bio: '',
        specialization: [],
        veg_only: false,
        years_experience: 0,
        languages: []
    });
    const [availability, setAvailability] = useState({
        days: [],
        time_slots: []
    });
    const [pricing, setPricing] = useState({
        consultation: 0,
        follow_up: 0
    });
    const [certificates, setCertificates] = useState([]);

    const specializationOptions = [
        'weight_loss', 'weight_gain', 'diabetes', 'heart_health',
        'sports_nutrition', 'pregnancy', 'pediatric', 'geriatric',
        'digestive_health', 'vegetarian_vegan', 'general_wellness'
    ];

    const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/dietitian/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data.success) {
                const data = res.data.data;
                setProfile(data);
                setFormData({
                    bio: data.bio || '',
                    specialization: data.specialization || [],
                    veg_only: data.veg_only || false,
                    years_experience: data.years_experience || 0,
                    languages: data.languages || []
                });
                setAvailability(data.availability || { days: [], time_slots: [] });
                setPricing(data.fees || { consultation: 0, follow_up: 0 });
                setCertificates(data.certificates || []);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSpecializationChange = (spec) => {
        setFormData(prev => ({
            ...prev,
            specialization: prev.specialization.includes(spec)
                ? prev.specialization.filter(s => s !== spec)
                : [...prev.specialization, spec]
        }));
    };

    const handleLanguageAdd = (e) => {
        if (e.key === 'Enter' && e.target.value.trim()) {
            e.preventDefault();
            const lang = e.target.value.trim();
            if (!formData.languages.includes(lang)) {
                setFormData(prev => ({
                    ...prev,
                    languages: [...prev.languages, lang]
                }));
            }
            e.target.value = '';
        }
    };

    const handleLanguageRemove = (lang) => {
        setFormData(prev => ({
            ...prev,
            languages: prev.languages.filter(l => l !== lang)
        }));
    };

    const handleDayToggle = (day) => {
        setAvailability(prev => ({
            ...prev,
            days: prev.days.includes(day)
                ? prev.days.filter(d => d !== day)
                : [...prev.days, day]
        }));
    };

    const handleAddTimeSlot = () => {
        setAvailability(prev => ({
            ...prev,
            time_slots: [...prev.time_slots, { start: '09:00', end: '17:00' }]
        }));
    };

    const handleTimeSlotChange = (index, field, value) => {
        setAvailability(prev => ({
            ...prev,
            time_slots: prev.time_slots.map((slot, i) =>
                i === index ? { ...slot, [field]: value } : slot
            )
        }));
    };

    const handleRemoveTimeSlot = (index) => {
        setAvailability(prev => ({
            ...prev,
            time_slots: prev.time_slots.filter((_, i) => i !== index)
        }));
    };

    const handleCertificateUpload = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
            formData.append('certificates', files[i]);
        }

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
                `${process.env.REACT_APP_API_URL}/dietitian/certificates`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (res.data.success) {
                alert('Certificates uploaded successfully!');
                fetchProfile();
            }
        } catch (error) {
            console.error('Error uploading certificates:', error);
            alert('Failed to upload certificates');
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            // Update profile
            await axios.post(
                `${process.env.REACT_APP_API_URL}/dietitian/profile`,
                formData,
                { headers }
            );

            // Update availability
            await axios.put(
                `${process.env.REACT_APP_API_URL}/dietitian/me/availability`,
                availability,
                { headers }
            );

            // Update pricing
            await axios.put(
                `${process.env.REACT_APP_API_URL}/dietitian/me/pricing`,
                pricing,
                { headers }
            );

            alert('Profile updated successfully!');
            fetchProfile();
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <DietitianLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="spinner"></div>
                </div>
            </DietitianLayout>
        );
    }

    return (
        <DietitianLayout>
            <div className="max-w-4xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Profile Settings</h1>

                {/* Basic Information */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bio
                            </label>
                            <textarea
                                name="bio"
                                value={formData.bio}
                                onChange={handleInputChange}
                                rows="4"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                placeholder="Tell clients about yourself..."
                                maxLength="1000"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                {formData.bio.length}/1000 characters
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Years of Experience
                            </label>
                            <input
                                type="number"
                                name="years_experience"
                                value={formData.years_experience}
                                onChange={handleInputChange}
                                min="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="veg_only"
                                    checked={formData.veg_only}
                                    onChange={handleInputChange}
                                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                                />
                                <span className="text-sm font-medium text-gray-700">
                                    I only provide vegetarian diet plans
                                </span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Specializations */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Specializations</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {specializationOptions.map(spec => (
                            <label key={spec} className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.specialization.includes(spec)}
                                    onChange={() => handleSpecializationChange(spec)}
                                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                                />
                                <span className="text-sm text-gray-700 capitalize">
                                    {spec.replace(/_/g, ' ')}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Languages */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Languages</h2>
                    <div className="mb-3">
                        <input
                            type="text"
                            onKeyPress={handleLanguageAdd}
                            placeholder="Type a language and press Enter"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {formData.languages.map(lang => (
                            <span
                                key={lang}
                                className="px-3 py-1 bg-primary text-white rounded-full text-sm flex items-center gap-2"
                            >
                                {lang}
                                <button
                                    onClick={() => handleLanguageRemove(lang)}
                                    className="hover:text-red-200"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>

                {/* Availability */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Availability</h2>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Available Days
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {daysOfWeek.map(day => (
                                <label key={day} className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={availability.days.includes(day)}
                                        onChange={() => handleDayToggle(day)}
                                        className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                                    />
                                    <span className="text-sm text-gray-700 capitalize">{day}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Time Slots
                        </label>
                        <div className="space-y-3">
                            {availability.time_slots.map((slot, index) => (
                                <div key={index} className="flex items-center gap-3">
                                    <input
                                        type="time"
                                        value={slot.start}
                                        onChange={(e) => handleTimeSlotChange(index, 'start', e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                    <span className="text-gray-500">to</span>
                                    <input
                                        type="time"
                                        value={slot.end}
                                        onChange={(e) => handleTimeSlotChange(index, 'end', e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                    <button
                                        onClick={() => handleRemoveTimeSlot(index)}
                                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={handleAddTimeSlot}
                            className="mt-3 px-4 py-2 text-primary border border-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                        >
                            + Add Time Slot
                        </button>
                    </div>
                </div>

                {/* Pricing */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Pricing</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Consultation Fee (₹)
                            </label>
                            <input
                                type="number"
                                value={pricing.consultation}
                                onChange={(e) => setPricing(prev => ({ ...prev, consultation: parseFloat(e.target.value) }))}
                                min="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Follow-up Fee (₹)
                            </label>
                            <input
                                type="number"
                                value={pricing.follow_up}
                                onChange={(e) => setPricing(prev => ({ ...prev, follow_up: parseFloat(e.target.value) }))}
                                min="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                        </div>
                    </div>
                </div>

                {/* Certificates */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Certificates</h2>
                    <div className="mb-4">
                        <input
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleCertificateUpload}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-dark"
                        />
                        <p className="text-xs text-gray-500 mt-2">
                            Upload your professional certificates (PDF, JPG, PNG - Max 5MB each)
                        </p>
                    </div>
                    {certificates.length > 0 && (
                        <div className="space-y-2">
                            {certificates.map((cert, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <span className="text-sm text-gray-700">{cert.filename}</span>
                                    <span className="text-xs text-gray-500">
                                        {new Date(cert.uploadedAt).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                    <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Saving...' : 'Save Profile'}
                    </button>
                </div>
            </div>
        </DietitianLayout>
    );
};

export default DietitianProfilePage;
