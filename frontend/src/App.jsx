import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Timeline from './pages/Timeline';
import Upload from './pages/Upload';
import MoodTracker from './pages/MoodTracker';
import Journal from './pages/Journal';
import OnThisDay from './pages/OnThisDay';
import SmartSearch from './pages/SmartSearch';
import MemoryCapsule from './pages/MemoryCapsule';
import Analytics from './pages/Analytics';
import AIStory from './pages/AIStory';
import Profile from './pages/Profile';
import SharedMemory from './pages/SharedMemory';
import LoadingSpinner from './components/LoadingSpinner';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  return user ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  return user ? <Navigate to="/" /> : children;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/reset-password/:token" element={<PublicRoute><ResetPassword /></PublicRoute>} />

      {/* Shared memory - public */}
      <Route path="/shared/:token" element={<SharedMemory />} />

      {/* Protected routes */}
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Timeline />} />
        <Route path="upload" element={<Upload />} />
        <Route path="mood" element={<MoodTracker />} />
        <Route path="journal" element={<Journal />} />
        <Route path="on-this-day" element={<OnThisDay />} />
        <Route path="search" element={<SmartSearch />} />
        <Route path="capsule" element={<MemoryCapsule />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="ai-story" element={<AIStory />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
