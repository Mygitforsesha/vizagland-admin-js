import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const {
    login,
    isAuthenticated,
    isAdmin,
    isInitializing,
    permissionError,
    clearPermissionError,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const locationState = location.state;
  const showPermissionError =
    permissionError ||
    (locationState?.permissionDenied
      ? 'You do not have permission to access the admin portal.'
      : null);

  useEffect(() => {
    if (!isInitializing && isAuthenticated && isAdmin) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isAdmin, isInitializing, navigate]);

  useEffect(() => {
    return () => clearPermissionError();
  }, [clearPermissionError]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    clearPermissionError();
    setIsSubmitting(true);

    try {
      const message = await login(email.trim(), password);
      showToast(message ?? 'Login successful.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      if (error instanceof Error && error.message.includes('permission')) {
        return;
      }
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to sign in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-700 via-primary-800 to-neutral-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-400 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 text-white max-w-lg">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Home className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Vizag Land</h2>
              <p className="text-primary-200 text-sm">CRM Admin Portal</p>
            </div>
          </div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Manage Your Real Estate<br />Properties Efficiently
          </h1>
          <p className="text-primary-200 text-lg leading-relaxed">
            Comprehensive property management, verification, and analytics platform for Visakhapatnam's premier real estate marketplace.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6">
            <div>
              <p className="text-3xl font-bold">12K+</p>
              <p className="text-primary-200 text-sm">Properties</p>
            </div>
            <div>
              <p className="text-3xl font-bold">4.5K+</p>
              <p className="text-primary-200 text-sm">Active Users</p>
            </div>
            <div>
              <p className="text-3xl font-bold">98%</p>
              <p className="text-primary-200 text-sm">Verified</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Home className="w-8 h-8 text-primary-600" />
            <span className="text-xl font-bold text-neutral-800">Vizag Land</span>
          </div>

          <h2 className="text-2xl font-bold text-neutral-900 mb-1">Welcome Back</h2>
          <p className="text-neutral-500 mb-8">Sign in to your admin account</p>

          {showPermissionError && (
            <div className="mb-5 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
              {showPermissionError}
            </div>
          )}

          {errorMessage && (
            <div className="mb-5 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-neutral-600">Remember me</span>
              </label>
              <button type="button" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isInitializing}
              className="btn-primary w-full py-2.5 text-sm disabled:opacity-60"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-neutral-400 mt-8">
            Vizag Land CRM Admin v2.0 - Authorized Access Only
          </p>
        </div>
      </div>
    </div>
  );
}
