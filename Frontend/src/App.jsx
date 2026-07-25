import { Routes, Route, Navigate } from 'react-router-dom'
import { auth, db } from "./firebase";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LandingPage from './pages/LandingPage.jsx'
import AuthPage from './pages/authpage.jsx'
import Dashboard from './pages/dashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import TrapAnalytics from './pages/trap-analytics.jsx'
import ReportsPage from './pages/Report.jsx'
import OrchardMap from './pages/Orchard-Map.jsx'
import PestAlertsPage from './pages/pest-alert.jsx'

// Protected Route Component
function ProtectedAdminRoute({ children }) {
  const { user, role, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[#070213] text-white flex items-center justify-center">Loading session...</div>;
  if (!user || role !== "Admin") {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/signup" element={<AuthPage />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/admin" element={
        <ProtectedAdminRoute>
          <AdminDashboard />
        </ProtectedAdminRoute>
      } />
      <Route path="/dashborad" element={<Navigate to="/dashboard" replace />} />
      <Route path="/orchard-maps" element={<OrchardMap />} />
      <Route path="/trap-analytics" element={<TrapAnalytics />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/pest-alerts" element={<PestAlertsPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  console.log("Firebase connected successfully:", auth.app.name, db.app.name);
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}