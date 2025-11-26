import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import DietitianLayout from '../../components/dietitian/DietitianLayout';

const ConsultationsList = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(searchParams.get('status') || 'all');

    const tabs = [
        { key: 'all', label: 'All', icon: '📋' },
        { key: 'pending', label: 'Pending', icon: '⏰' },
        { key: 'confirmed', label: 'Upcoming', icon: '📅' },
        { key: 'completed', label: 'Completed', icon: '✅' },
        { key: 'cancelled', label: 'Cancelled', icon: '❌' }
    ];

    useEffect(() => {
        fetchConsultations();
    }, [activeTab]);

    const fetchConsultations = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = activeTab !== 'all' ? `?status=${activeTab}` : '';
            const res = await axios.get(
                `${process.env.REACT_APP_API_URL}/consultations/dietitian/me${params}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setConsultations(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching consultations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setSearchParams(tab !== 'all' ? { status: tab } : {});
    };

    const handleAccept = async (id) => {
        if (!window.confirm('Accept this consultation request?')) return;

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
                `${process.env.REACT_APP_API_URL}/consultations/${id}/accept`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                alert('Consultation accepted successfully!');
                fetchConsultations();
            }
        } catch (error) {
            console.error('Error accepting consultation:', error);
            alert('Failed to accept consultation');
        }
    };

    const handleDecline = async (id) => {
        const reason = window.prompt('Please provide a reason for declining:');
        if (!reason) return;

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
                `${process.env.REACT_APP_API_URL}/consultations/${id}/decline`,
                { reason },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                alert('Consultation declined');
                fetchConsultations();
            }
        } catch (error) {
            console.error('Error declining consultation:', error);
            alert('Failed to decline consultation');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'bg-yellow-100 text-yellow-800',
            confirmed: 'bg-blue-100 text-blue-800',
            completed: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800'
        };
        return badges[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <DietitianLayout>
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Consultations</h1>

                {/* Tabs */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
                    <div className="flex overflow-x-auto">
                        {tabs.map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => handleTabChange(tab.key)}
                                className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.key
                                        ? 'border-primary text-primary font-semibold'
                                        : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <span>{tab.icon}</span>
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Consultations List */}
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="spinner"></div>
                    </div>
                ) : consultations.length > 0 ? (
                    <div className="space-y-4">
                        {consultations.map(consultation => (
                            <div
                                key={consultation._id}
                                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-semibold text-lg">
                                            {consultation.client_id?.name?.charAt(0) || 'C'}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-lg font-semibold text-gray-900">
                                                    {consultation.client_id?.name || 'Client'}
                                                </h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(consultation.status)}`}>
                                                    {consultation.status}
                                                </span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${consultation.booking_type === 'consultation'
                                                        ? 'bg-purple-100 text-purple-800'
                                                        : 'bg-indigo-100 text-indigo-800'
                                                    }`}>
                                                    {consultation.booking_type === 'consultation' ? 'Initial' : 'Follow-up'}
                                                </span>
                                            </div>
                                            <div className="space-y-1 text-sm text-gray-600">
                                                <p>📧 {consultation.client_id?.email}</p>
                                                {consultation.scheduled_date && (
                                                    <p>📅 {new Date(consultation.scheduled_date).toLocaleDateString()} at {consultation.scheduled_time?.start || 'TBD'}</p>
                                                )}
                                                <p>💰 ₹{consultation.amount?.toLocaleString()}</p>
                                                {consultation.notes && (
                                                    <p className="mt-2 text-gray-700">
                                                        <span className="font-medium">Notes:</span> {consultation.notes}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2 ml-4">
                                        {consultation.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleAccept(consultation._id)}
                                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    onClick={() => handleDecline(consultation._id)}
                                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                                                >
                                                    Decline
                                                </button>
                                            </>
                                        )}
                                        <Link
                                            to={`/dietitian/consultations/${consultation._id}`}
                                            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium text-center"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="text-6xl mb-4">📭</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            No consultations found
                        </h3>
                        <p className="text-gray-600">
                            {activeTab === 'pending'
                                ? 'No pending consultation requests at the moment.'
                                : `No ${activeTab === 'all' ? '' : activeTab} consultations yet.`}
                        </p>
                    </div>
                )}
            </div>
        </DietitianLayout>
    );
};

export default ConsultationsList;
