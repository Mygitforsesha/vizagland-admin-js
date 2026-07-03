import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import VerificationQueue from './pages/VerificationQueue';
import VerificationDetails from './pages/VerificationDetails';
import AdvancedSearch from './pages/AdvancedSearch';
import Properties from './pages/Properties';
import PropertyDetails from './pages/PropertyDetails';
import DuplicateChecker from './pages/DuplicateChecker';
import UserManagement from './pages/UserManagement';
import UserCreate from './pages/UserCreate';
import UserDetails from './pages/UserDetails';
import Reports from './pages/Reports';
import Downloads from './pages/Downloads';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import ActivityLogs from './pages/ActivityLogs';
import Advertisements from './pages/Advertisements';
import PropertyImports from './pages/PropertyImports';
import PropertyImportDetails from './pages/PropertyImportDetails';
import Help from './pages/Help';
import Logout from './pages/Logout';

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '');

export default function App() {
  return (
    <BrowserRouter basename={routerBasename || undefined}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/verification-queue" element={<VerificationQueue />} />
            <Route path="/verification-details/:id" element={<VerificationDetails />} />
            <Route path="/advanced-search" element={<AdvancedSearch />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/properties/:property_id" element={<PropertyDetails />} />
            <Route path="/duplicate-checker" element={<DuplicateChecker />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/users/new" element={<UserCreate />} />
            <Route path="/users/:user_id" element={<UserDetails />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/downloads" element={<Downloads />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/activity-logs" element={<ActivityLogs />} />
            <Route path="/advertisements" element={<Advertisements />} />
            <Route path="/property-imports" element={<PropertyImports />} />
            <Route path="/property-imports/:property_import_job_id" element={<PropertyImportDetails />} />
            <Route path="/help" element={<Help />} />
            <Route path="/logout" element={<Logout />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
