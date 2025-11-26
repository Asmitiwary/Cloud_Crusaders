import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import DietitianLayout from '../../components/dietitian/DietitianLayout';

const DietitianDashboard = () => {
    const [analytics, setAnalytics] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [analyticsRes, profileRes] = await Promise.all([
                axios.get(`${process.env.REACT_APP_API_URL}/consultations/dietitian/analytics`, { headers }),
                axios.get(`${process.env.REACT_APP_API_URL}/dietitian/me`, { headers })
            ]);

            if (analyticsRes.data.success) {
                setAnalytics(analyticsRes.data.data);
            }

            if (profileRes.data.success) {
                setProfile(profileRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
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

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'bg-yellow-100 text-yellow-800',
            approved: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800'
        };
        return badges[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <DietitianLayout>
            <div>
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600 mt-2">Welcome back! Here's your overview.</p>
                </div>

                {/* Verification Status Banner */}
                {profile?.approval_status !== 'approved' && (
                    <div className={`mb-6 p-4 rounded-lg ${profile?.approval_status === 'pending'
                            ? 'bg-yellow-50 border border-yellow-200'
                            : 'bg-red-50 border border-red-200'
                        }`}>
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">
                                {profile?.approval_status === 'pending' ? '⏳' : '❌'}
                            </span>
                            <div>
                                <h3 className="font-semibold text-gray-900">
                                    {profile?.approval_status === 'pending'
                                        ? 'Verification Pending'
                                        : 'Verification Rejected'}
                                </h3>
                                <p className="text-sm text-gray-600">
                                    {profile?.approval_status === 'pending'
                                        ? 'Your profile is under review. You will be notified once approved.'
                                        : 'Your profile was not approved. Please contact support for more information.'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-gray-600">Total Clients</h3>
                            <span className="text-2xl">👥</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">
                            {analytics?.totalClients || 0}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-gray-600">Total Consultations</h3>
                            <span className="text-2xl">📅</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">
                            {analytics?.totalConsultations || 0}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-gray-600">Monthly Earnings</h3>
                            <span className="text-2xl">💰</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">
                            ₹{analytics?.monthlyEarnings?.toLocaleString() || 0}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-gray-600">Pending Requests</h3>
                            <span className="text-2xl">⏰</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">
                            {analytics?.consultationsByStatus?.pending || 0}
                        </p>
                    </div>
                </div>

                {/* Recent Consultations */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Recent Consultations</h2>
                        <Link
                            to="/dietitian/consultations"
                            className="text-primary hover:underline text-sm font-medium"
                        >
                            View All →
                        </Link>
                    </div>

                    {analytics?.recentConsultations?.length > 0 ? (
                        <div className="space-y-4">
                            {analytics.recentConsultations.map((consultation) => (
                                <div
                                    key={consultation._id}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-semibold">
                                            {consultation.client_id?.name?.charAt(0) || 'C'}
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-900">
                                                {consultation.client_id?.name || 'Client'}
                                            </h4>
                                            <p className="text-sm text-gray-500">
                                                {new Date(consultation.scheduled_date || consultation.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${consultation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                consultation.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                                                    consultation.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                        'bg-gray-100 text-gray-800'
                                            }`}>
                                            {consultation.status}
                                        </span>
                                        <Link
                                            to={`/dietitian/consultations/${consultation._id}`}
                                            className="text-primary hover:underline text-sm font-medium"
                                        >
                                            View
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-500 py-8">
                            No consultations yet. Clients will appear here once they book with you.
                        </p>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    <Link
                        to="/dietitian/profile"
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                    >
                        <div className="text-3xl mb-3">👤</div>
                        <h3 className="font-semibold text-gray-900 mb-2">Edit Profile</h3>
                        <p className="text-sm text-gray-600">
                            Update your bio, specializations, and availability
                        </p>
                    </Link>

                    <Link
                        to="/dietitian/consultations?status=pending"
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                    >
                        <div className="text-3xl mb-3">📋</div>
                        <h3 className="font-semibold text-gray-900 mb-2">Pending Requests</h3>
                        <p className="text-sm text-gray-600">
                            Review and accept consultation requests
                        </p>
                    </Link>

                    <Link
                        to="/dietitian/analytics"
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                    >
                        <div className="text-3xl mb-3">📈</div>
                        <h3 className="font-semibold text-gray-900 mb-2">View Analytics</h3>
                        <p className="text-sm text-gray-600">
                            Track your performance and earnings
                        </p>
                    </Link>
                </div>
            </div>
        </DietitianLayout>
    );
};

export default DietitianDashboard;
