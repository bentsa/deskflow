import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const { user, logout, initializing } = useAuth();

  if (initializing) {
    // Briefly shown while we ask the API whether the access_token cookie
    // (if any) still represents a valid session.
    return (
      <div className="app-shell">
        <Navbar user={null} />
        <div className="loading-state">Loading DeskFlow…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-shell">
        <Navbar user={null} />
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<LoginPage />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={logout} />
      <Routes>
        <Route
          path="*"
          element={user.role === 'Admin' ? <AdminDashboard /> : <EmployeeDashboard />}
        />
      </Routes>
    </div>
  );
}
