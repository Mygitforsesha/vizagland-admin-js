import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { ApiError } from '../services/api';
import { createAdminUser } from '../services/userService';
import { formatApiErrors, getFieldErrors } from '../utils/apiErrors';

const creatableRoles = [
  { value: 'admin', label: 'Admin' },
  { value: 'employee', label: 'Employee' },
  { value: 'agent', label: 'Agent' },
  { value: 'member', label: 'Member' },
];

export default function UserCreate() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    user_full_name: '',
    user_phone: '',
    user_email: '',
    user_role: 'member',
    user_password: '',
    user_password_confirmation: '',
    user_dob: '',
    user_gender: '',
    user_village: '',
    user_district: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    document.title = 'Create User | Vizag Land Admin';
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const response = await createAdminUser({
        user_full_name: form.user_full_name.trim(),
        user_phone: form.user_phone.trim(),
        user_email: form.user_email.trim() || undefined,
        user_role: form.user_role,
        user_password: form.user_password,
        user_password_confirmation: form.user_password_confirmation,
        user_dob: form.user_dob || undefined,
        user_gender: form.user_gender || undefined,
        user_village: form.user_village.trim() || undefined,
        user_district: form.user_district.trim() || undefined,
      });

      navigate(`/users/${response.data.user_id}`, {
        replace: true,
        state: { successMessage: 'User created successfully.' },
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(formatApiErrors(error));
        setFieldErrors(getFieldErrors(error));
      } else {
        setErrorMessage('Unable to create user. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to="/users" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-600 mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Users
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900">Create User</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Add a new admin portal user</p>
        </div>
      </div>

      <form onSubmit={(event) => void handleSubmit(event)} className="card p-6 space-y-6 max-w-3xl">
        {errorMessage && (
          <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
            {errorMessage}
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold text-neutral-800 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Full Name</label>
              <input
                type="text"
                value={form.user_full_name}
                onChange={(e) => updateField('user_full_name', e.target.value)}
                className="input-field"
                required
              />
              {fieldErrors.user_full_name && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.user_full_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Phone</label>
              <input
                type="tel"
                value={form.user_phone}
                onChange={(e) => updateField('user_phone', e.target.value)}
                className="input-field"
                required
              />
              {fieldErrors.user_phone && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.user_phone}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Email</label>
              <input
                type="email"
                value={form.user_email}
                onChange={(e) => updateField('user_email', e.target.value)}
                className="input-field"
              />
              {fieldErrors.user_email && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.user_email}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Role</label>
              <select
                value={form.user_role}
                onChange={(e) => updateField('user_role', e.target.value)}
                className="input-field"
                required
              >
                {creatableRoles.map((role) => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
              {fieldErrors.user_role && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.user_role}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Password</label>
              <input
                type="password"
                value={form.user_password}
                onChange={(e) => updateField('user_password', e.target.value)}
                className="input-field"
                required
              />
              {fieldErrors.user_password && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.user_password}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Confirm Password</label>
              <input
                type="password"
                value={form.user_password_confirmation}
                onChange={(e) => updateField('user_password_confirmation', e.target.value)}
                className="input-field"
                required
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-neutral-800 mb-4">Optional Profile Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Date of Birth</label>
              <input
                type="date"
                value={form.user_dob}
                onChange={(e) => updateField('user_dob', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Gender</label>
              <select
                value={form.user_gender}
                onChange={(e) => updateField('user_gender', e.target.value)}
                className="input-field"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Village</label>
              <input
                type="text"
                value={form.user_village}
                onChange={(e) => updateField('user_village', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">District</label>
              <input
                type="text"
                value={form.user_district}
                onChange={(e) => updateField('user_district', e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Link to="/users" className="btn-secondary text-sm">Cancel</Link>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60">
            <UserPlus className="w-4 h-4" />
            {isSubmitting ? 'Creating...' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  );
}
