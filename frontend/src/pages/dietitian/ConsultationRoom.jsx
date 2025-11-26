import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import DietitianLayout from '../../components/dietitian/DietitianLayout';
import { io } from 'socket.io-client';

const ConsultationRoom = () => {
    const { id } = useParams();
    const [consultation, setConsultation] = useState(null);
    const [clientPreferences, setClientPreferences] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [dietitianNotes, setDietitianNotes] = useState('');
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const messagesEndRef = useRef(null);
    const socketRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchConsultationDetails();
        fetchMessages();
        initializeSocket();

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const initializeSocket = () => {
        const token = localStorage.getItem('token');
        socketRef.current = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
            auth: { token }
        });

        socketRef.current.on('newMessage', (message) => {
            if (message.booking_id === id) {
                setMessages(prev => [...prev, message]);
            }
        });
    };

    const fetchConsultationDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(
                `${process.env.REACT_APP_API_URL}/consultations/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setConsultation(res.data.data.consultation);
                setClientPreferences(res.data.data.clientPreferences);
                setDietitianNotes(res.data.data.consultation.dietitian_notes || '');
            }
        } catch (error) {
            console.error('Error fetching consultation:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(
                `${process.env.REACT_APP_API_URL}/messages/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setMessages(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
                `${process.env.REACT_APP_API_URL}/messages/${id}`,
                { content: newMessage },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setNewMessage('');
                // Message will be added via socket
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
        }
    };

    const handlePlanUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('plan', file);

        setUploading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
                `${process.env.REACT_APP_API_URL}/consultations/${id}/plan`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (res.data.success) {
                alert('Plan uploaded successfully!');
                fetchConsultationDetails();
            }
        } catch (error) {
            console.error('Error uploading plan:', error);
            alert('Failed to upload plan');
        } finally {
            setUploading(false);
        }
    };

    const handleSaveNotes = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(
                `${process.env.REACT_APP_API_URL}/consultations/${id}/notes`,
                { dietitian_notes: dietitianNotes },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                alert('Notes saved successfully!');
            }
        } catch (error) {
            console.error('Error saving notes:', error);
            alert('Failed to save notes');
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

    if (!consultation) {
        return (
            <DietitianLayout>
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Consultation not found</h2>
                    <p className="text-gray-600">The consultation you're looking for doesn't exist.</p>
                </div>
            </DietitianLayout>
        );
    }

    return (
        <DietitianLayout>
            <div className="grid grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
                {/* Left Panel - Client Info */}
                <div className="col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-y-auto">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Client Information</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600">Name</label>
                            <p className="text-gray-900 font-medium">{consultation.client_id?.name}</p>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-600">Email</label>
                            <p className="text-gray-900">{consultation.client_id?.email}</p>
                        </div>

                        {consultation.client_id?.phone && (
                            <div>
                                <label className="text-sm font-medium text-gray-600">Phone</label>
                                <p className="text-gray-900">{consultation.client_id.phone}</p>
                            </div>
                        )}

                        <div>
                            <label className="text-sm font-medium text-gray-600">Dietary Preference</label>
                            <p className="text-gray-900">
                                {consultation.client_id?.vegetarian_mode ? '🥬 Vegetarian' : '🍖 Non-Vegetarian'}
                            </p>
                        </div>

                        {clientPreferences && (
                            <>
                                {clientPreferences.goals && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-600">Goals</label>
                                        <p className="text-gray-900">{clientPreferences.goals}</p>
                                    </div>
                                )}

                                {clientPreferences.allergies && clientPreferences.allergies.length > 0 && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-600">Allergies</label>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {clientPreferences.allergies.map((allergy, idx) => (
                                                <span key={idx} className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                                                    {allergy}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {clientPreferences.health_conditions && clientPreferences.health_conditions.length > 0 && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-600">Health Conditions</label>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {clientPreferences.health_conditions.map((condition, idx) => (
                                                <span key={idx} className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs">
                                                    {condition}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        <div className="pt-4 border-t border-gray-200">
                            <label className="text-sm font-medium text-gray-600 mb-2 block">Dietitian Notes</label>
                            <textarea
                                value={dietitianNotes}
                                onChange={(e) => setDietitianNotes(e.target.value)}
                                rows="6"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                                placeholder="Private notes about this client..."
                            />
                            <button
                                onClick={handleSaveNotes}
                                className="mt-2 w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm"
                            >
                                Save Notes
                            </button>
                        </div>
                    </div>
                </div>

                {/* Center Panel - Chat */}
                <div className="col-span-6 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
                    <div className="p-4 border-b border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900">Chat</h2>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((message) => {
                            const isMe = message.sender_id === consultation.dietitian_id._id;
                            return (
                                <div key={message._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] px-4 py-2 rounded-lg ${isMe
                                            ? 'bg-primary text-white'
                                            : 'bg-gray-100 text-gray-900'
                                        }`}>
                                        <p className="text-sm">{message.content}</p>
                                        <p className={`text-xs mt-1 ${isMe ? 'text-blue-100' : 'text-gray-500'}`}>
                                            {new Date(message.createdAt).toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                            <button
                                type="submit"
                                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                            >
                                Send
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right Panel - Plan Upload */}
                <div className="col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-y-auto">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Diet Plan</h2>

                    {consultation.plan_pdf ? (
                        <div className="space-y-4">
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-2xl">📄</span>
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-900">Plan Uploaded</p>
                                        <p className="text-xs text-gray-600">
                                            {new Date(consultation.plan_pdf.uploadedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <a
                                    href={`${process.env.REACT_APP_API_URL}/${consultation.plan_pdf.path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-center text-sm"
                                >
                                    View Plan
                                </a>
                            </div>

                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                className="w-full px-4 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
                            >
                                {uploading ? 'Uploading...' : 'Upload New Plan'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg text-center">
                                <div className="text-4xl mb-2">📋</div>
                                <p className="text-sm text-gray-600 mb-4">No plan uploaded yet</p>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
                                >
                                    {uploading ? 'Uploading...' : 'Upload Plan'}
                                </button>
                            </div>
                        </div>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf"
                        onChange={handlePlanUpload}
                        className="hidden"
                    />

                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs text-blue-800">
                            💡 <strong>Tip:</strong> Upload a PDF diet plan for your client. They will be able to view and download it.
                        </p>
                    </div>
                </div>
            </div>
        </DietitianLayout>
    );
};

export default ConsultationRoom;
