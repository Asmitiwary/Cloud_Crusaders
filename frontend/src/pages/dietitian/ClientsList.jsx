import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import DietitianLayout from '../../components/dietitian/DietitianLayout';

const ClientsList = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(
                `${process.env.REACT_APP_API_URL}/dietitian/me/clients`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setClients(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching clients:', error);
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
                    <h1 className="text-3xl font-bold text-gray-900">My Clients</h1>
                    <p className="text-gray-600 mt-2">
                        {clients.length} {clients.length === 1 ? 'client' : 'clients'} total
                    </p>
                </div>

                {clients.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {clients.map((clientData) => (
                            <div
                                key={clientData.client._id}
                                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center font-bold text-2xl">
                                        {clientData.client.name?.charAt(0) || 'C'}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                            {clientData.client.name}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {clientData.client.email}
                                        </p>
                                        {clientData.client.phone && (
                                            <p className="text-sm text-gray-600">
                                                {clientData.client.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600">Dietary Preference:</span>
                                        <span className="font-medium text-gray-900">
                                            {clientData.client.vegetarian_mode ? '🥬 Veg' : '🍖 Non-Veg'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600">Total Consultations:</span>
                                        <span className="font-medium text-gray-900">
                                            {clientData.totalConsultations}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600">First Consultation:</span>
                                        <span className="font-medium text-gray-900">
                                            {new Date(clientData.firstConsultationDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600">Last Consultation:</span>
                                        <span className="font-medium text-gray-900">
                                            {new Date(clientData.lastConsultationDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>

                                <Link
                                    to={`/dietitian/consultations?client=${clientData.client._id}`}
                                    className="block w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-center text-sm font-medium"
                                >
                                    View Consultation History
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="text-6xl mb-4">👥</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            No clients yet
                        </h3>
                        <p className="text-gray-600">
                            Clients will appear here once they book consultations with you.
                        </p>
                    </div>
                )}
            </div>
        </DietitianLayout>
    );
};

export default ClientsList;
