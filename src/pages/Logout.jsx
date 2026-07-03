import { useNavigate } from 'react-router-dom';
import { LogOut, ArrowLeft } from 'lucide-react';
import { logout } from '../services/authService';

export default function Logout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="card p-8 max-w-sm w-full text-center">
        <div className="w-16 h-16 bg-error-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <LogOut className="w-8 h-8 text-error-600" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">Confirm Logout</h2>
        <p className="text-sm text-neutral-500 mb-6">
          Are you sure you want to sign out of your admin account? You will need to sign in again to access the dashboard.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          <button
            onClick={handleLogout}
            className="btn-danger flex-1 flex items-center justify-center gap-2 text-sm"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}
