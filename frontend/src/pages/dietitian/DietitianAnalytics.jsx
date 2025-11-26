import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DietitianLayout from '../../components/dietitian/DietitianLayout';

const DietitianAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(
                `${process.env.REACT_APP_API_URL}/consultations/dietitian/analytics`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setAnalytics(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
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

    return (
        <DietitianLayout>
            <div>
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
                    <p className="text-gray-600 mt-2">Track your performance and earnings</p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium opacity-90">Total Clients</h3>
                            <span className="text-3xl">👥</span>
                        </div>
                        <p className="text-4xl font-bold">{analytics?.totalClients || 0}</p>
                        <p className="text-sm opacity-75 mt-2">Unique clients served</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium opacity-90">Total Consultations</h3>
                            <span className="text-3xl">📅</span>
                        </div>
                        <p className="text-4xl font-bold">{analytics?.totalConsultations || 0}</p>
                        <p className="text-sm opacity-75 mt-2">All time consultations</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium opacity-90">Total Earnings</h3>
                            <span className="text-3xl">💰</span>
                        </div>
                        <p className="text-4xl font-bold">₹{analytics?.totalEarnings?.toLocaleString() || 0}</p>
                        <p className="text-sm opacity-75 mt-2">All time earnings</p>
                    </div>

                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium opacity-90">Average Rating</h3>
                            <span className="text-3xl">⭐</span>
                        </div>
                        <p className="text-4xl font-bold">{analytics?.averageRating?.toFixed(1) || '0.0'}</p>
                        <p className="text-sm opacity-75 mt-2">Out of 5.0</p>
                    </div>
                </div>

                {/* Monthly Earnings */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">This Month</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                            <p className="text-sm text-green-700 font-medium mb-1">Monthly Earnings</p>
                            <p className="text-3xl font-bold text-green-900">
                                ₹{analytics?.monthlyEarnings?.toLocaleString() || 0}
                            </p>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm text-blue-700 font-medium mb-1">Completed Consultations</p>
                            <p className="text-3xl font-bold text-blue-900">
                                {analytics?.consultationsByStatus?.completed || 0}
                            </p>
                        </div>
                        <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <p className="text-sm text-yellow-700 font-medium mb-1">Pending Requests</p>
                            <p className="text-3xl font-bold text-yellow-900">
                                {analytics?.consultationsByStatus?.pending || 0}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Consultations by Status */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Consultations by Status</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <div className="text-3xl mb-2">⏰</div>
                            <p className="text-2xl font-bold text-yellow-900">
                                {analytics?.consultationsByStatus?.pending || 0}
                            </p>
                            <p className="text-sm text-yellow-700 font-medium">Pending</p>
                        </div>
                        <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="text-3xl mb-2">📅</div>
                            <p className="text-2xl font-bold text-blue-900">
                                {analytics?.consultationsByStatus?.confirmed || 0}
                            </p>
                            <p className="text-sm text-blue-700 font-medium">Confirmed</p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                            <div className="text-3xl mb-2">✅</div>
                            <p className="text-2xl font-bold text-green-900">
                                {analytics?.consultationsByStatus?.completed || 0}
                            </p>
                            <p className="text-sm text-green-700 font-medium">Completed</p>
                        </div>
                        <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                            <div className="text-3xl mb-2">❌</div>
                            <p className="text-2xl font-bold text-red-900">
                                {analytics?.consultationsByStatus?.cancelled || 0}
                            </p>
                            <p className="text-sm text-red-700 font-medium">Cancelled</p>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
                    {analytics?.recentConsultations?.length > 0 ? (
                        <div className="space-y-3">
                            {analytics.recentConsultations.map((consultation) => (
                                <div
                                    key={consultation._id}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-semibold">
                                            {consultation.client_id?.name?.charAt(0) || 'C'}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {consultation.client_id?.name || 'Client'}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {new Date(consultation.createdAt).toLocaleDateString()}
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
                                        <span className="text-sm font-medium text-gray-900">
                                            ₹{consultation.amount?.toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-500 py-8">No recent activity</p>
                    )}
                </div>

                {/* Performance Insights */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Insights</h3>
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                                <p className="text-sm text-gray-700">
                                    You have served <strong>{analytics?.totalClients || 0}</strong> unique clients
                                </p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                                <p className="text-sm text-gray-700">
                                    Average earnings per consultation: <strong>₹{analytics?.totalConsultations > 0 ? Math.round(analytics.totalEarnings / analytics.totalConsultations).toLocaleString() : 0}</strong>
                                </p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                                <p className="text-sm text-gray-700">
                                    Completion rate: <strong>{analytics?.totalConsultations > 0 ? Math.round((analytics.consultationsByStatus.completed / analytics.totalConsultations) * 100) : 0}%</strong>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">🎯 Goals</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-700">Monthly Target: ₹50,000</span>
                                    <span className="text-sm font-medium text-gray-900">
                                        {analytics?.monthlyEarnings > 0 ? Math.round((analytics.monthlyEarnings / 50000) * 100) : 0}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-primary h-2 rounded-full transition-all"
                                        style={{ width: `${Math.min((analytics?.monthlyEarnings || 0) / 50000 * 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-700">Client Goal: 50 clients</span>
                                    <span className="text-sm font-medium text-gray-900">
                                        {analytics?.totalClients > 0 ? Math.round((analytics.totalClients / 50) * 100) : 0}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-green-500 h-2 rounded-full transition-all"
                                        style={{ width: `${Math.min((analytics?.totalClients || 0) / 50 * 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DietitianLayout>
    );
};

export default DietitianAnalytics;
