import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import ParticipantHome from './pages/ParticipantHome';
import SessionInteraction from './pages/SessionInteraction';
import Results from './pages/Results';

import AdminLayout from './components/AdminLayout';
import AdminSessions from './pages/AdminSessions';
import AdminLeaderboard from './pages/AdminLeaderboard';
import AdminAnalytics from './pages/AdminAnalytics';

function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
  return children;
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Participant */}
          <Route path="/home" element={
            <ProtectedRoute role="participant"><ParticipantHome /></ProtectedRoute>
          } />
          <Route path="/session/:sessionId" element={
            <ProtectedRoute role="participant"><SessionInteraction /></ProtectedRoute>
          } />
          <Route path="/results/:sessionId" element={
            <ProtectedRoute role="participant"><Results /></ProtectedRoute>
          } />

          {/* Admin — nested under AdminLayout */}
          <Route path="/admin" element={
            <ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="/admin/sessions" replace />} />
            <Route path="sessions" element={<AdminSessions />} />
            <Route path="analytics/:sessionId" element={<AdminAnalytics />} />
            <Route path="leaderboard" element={<AdminLeaderboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
