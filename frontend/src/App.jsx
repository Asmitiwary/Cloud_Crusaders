import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import ClientOnboarding from './pages/ClientOnboarding';
import DietitianSearch from './pages/DietitianSearch';
import DietitianProfile from './pages/DietitianProfile';
import DietitianVerification from './pages/DietitianVerification';
import BookingFlow from './pages/BookingFlow';
import Messaging from './pages/Messaging';
import Quizzes from './pages/Quizzes';
import XPDashboard from './pages/XPDashboard';
import EcoActions from './pages/EcoActions';
import AdminPanel from './pages/AdminPanel';
import Home from './pages/Home';
import MyBookings from './pages/MyBookings';
import GameHub from './pages/GameHub';
import PantryPanic from './components/games/PantryPanic';

// Dietitian Pages
import DietitianDashboard from './pages/dietitian/DietitianDashboard';
import DietitianProfilePage from './pages/dietitian/DietitianProfilePage';
import ConsultationsList from './pages/dietitian/ConsultationsList';
import ConsultationRoom from './pages/dietitian/ConsultationRoom';
import ClientsList from './pages/dietitian/ClientsList';
import DietitianAnalytics from './pages/dietitian/DietitianAnalytics';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
        return <Navigate to="/" />;
    }

    return children;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* Client Routes */}
                <Route
                    path="/onboarding"
                    element={
                        <ProtectedRoute allowedRoles={['client']}>
                            <ClientOnboarding />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitians"
                    element={
                        <ProtectedRoute allowedRoles={['client']}>
                            <DietitianSearch />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitian/:id"
                    element={
                        <ProtectedRoute>
                            <DietitianProfile />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/booking/:dietitianId"
                    element={
                        <ProtectedRoute allowedRoles={['client']}>
                            <BookingFlow />
                        </ProtectedRoute>
                    }
                />

                {/* Shared Routes */}
                <Route
                    path="/bookings"
                    element={
                        <ProtectedRoute>
                            <MyBookings />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/messages/:bookingId"
                    element={
                        <ProtectedRoute>
                            <Messaging />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/quizzes"
                    element={
                        <ProtectedRoute>
                            <Quizzes />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/xp"
                    element={
                        <ProtectedRoute>
                            <XPDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/eco-actions"
                    element={
                        <ProtectedRoute>
                            <EcoActions />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitian/verify"
                    element={
                        <ProtectedRoute allowedRoles={['dietitian']}>
                            <DietitianVerification />
                        </ProtectedRoute>
                    }
                />

                {/* Dietitian Portal Routes */}
                <Route
                    path="/dietitian"
                    element={
                        <ProtectedRoute allowedRoles={['dietitian']}>
                            <DietitianDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitian/profile"
                    element={
                        <ProtectedRoute allowedRoles={['dietitian']}>
                            <DietitianProfilePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitian/consultations"
                    element={
                        <ProtectedRoute allowedRoles={['dietitian']}>
                            <ConsultationsList />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitian/consultations/:id"
                    element={
                        <ProtectedRoute allowedRoles={['dietitian']}>
                            <ConsultationRoom />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitian/clients"
                    element={
                        <ProtectedRoute allowedRoles={['dietitian']}>
                            <ClientsList />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dietitian/analytics"
                    element={
                        <ProtectedRoute allowedRoles={['dietitian']}>
                            <DietitianAnalytics />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/games"
                    element={
                        <ProtectedRoute>
                            <GameHub />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/games/pantry-panic"
                    element={
                        <ProtectedRoute>
                            <PantryPanic />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Routes */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminPanel />
                        </ProtectedRoute>
                    }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
