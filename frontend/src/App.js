import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import Login from './pages/Login';

// Role dashboards
import AdminDashboard    from './pages/admin/AdminDashboard';
import ManagerDashboard  from './pages/manager/ManagerDashboard';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';

// Shared pages
import LeavesPage     from './pages/LeavesPage';
import ReviewsPage    from './pages/ReviewsPage';
import AttendancePage from './pages/AttendancePage';
import MessagesPage   from './pages/MessagesPage';
import UsersPage      from './pages/admin/UsersPage';

import { PrivateRoute, RoleRoute } from './components/common/PrivateRoute';
import Layout from './components/layout/Layout';

// Smart dashboard redirect based on role
const DashboardRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin')    return <AdminDashboard />;
  if (user.role === 'manager')  return <ManagerDashboard />;
  return <EmployeeDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Protected — all wrapped in Layout (navbar + sidebar) */}
          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardRedirect />} />
              <Route path="/leaves"      element={<LeavesPage />} />
              <Route path="/reviews"     element={<ReviewsPage />} />
              <Route path="/attendance"  element={<AttendancePage />} />
              <Route path="/messages"    element={<MessagesPage />} />

              {/* Admin-only */}
              <Route element={<RoleRoute roles={['admin']} />}>
                <Route path="/users" element={<UsersPage />} />
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
