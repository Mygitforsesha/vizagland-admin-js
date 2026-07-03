import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  User,
  MapPin,
  ClipboardList,
  Clock,
  Key,
  CreditCard,
  Ban,
  CircleCheck,
  Pencil,
  ExternalLink,
} from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ResetPasswordModal from '../components/users/ResetPasswordModal';
import { ApiError } from '../services/api';
import {
  fetchAdminUserById,
  resetAdminUserPassword,
  updateAdminUser,
  updateAdminUserStatus,
} from '../services/userService';
import { formatApiErrors, getFieldErrors } from '../utils/apiErrors';
import {
  displayList,
  displayValue,
  formatUserDate,
  formatUserDateTime,
  roleColors,
} from '../utils/userDisplay';

const creatableRoles = [
  { value: 'admin', label: 'Admin' },
  { value: 'employee', label: 'Employee' },
  { value: 'agent', label: 'Agent' },
  { value: 'member', label: 'Member' },
];

function Accordion({ title, icon, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          {icon}
          <span className="font-semibold text-neutral-800">{title}</span>
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-neutral-400" /> : <ChevronDown className="w-5 h-5 text-neutral-400" />}
      </button>
      {open && <div className="border-t border-neutral-100 p-5">{children}</div>}
    </div>
  );
}

function DetailField({  label, value  }) {
  return (
    <div>
      <p className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm text-neutral-800">{value}</p>
    </div>
  );
}

function hasLocationValue(value) {
  return value !== null && value !== undefined && value !== '';
}

function OptionalDetailField({ label, value }) {
  if (!hasLocationValue(value)) {
    return null;
  }

  return <DetailField label={label} value={displayValue(value)} />;
}

function getLocationField(user, profile, field) {
  return user[field] ?? profile?.[field];
}

function hasCoordinates(latitude, longitude) {
  return hasLocationValue(latitude) && hasLocationValue(longitude);
}

function buildGoogleMapsUrl(user, profile) {
  const latitude = getLocationField(user, profile, 'user_latitude');
  const longitude = getLocationField(user, profile, 'user_longitude');

  if (!hasCoordinates(latitude, longitude)) {
    return null;
  }

  const googleMapsUrl = getLocationField(user, profile, 'user_google_maps_url');
  if (hasLocationValue(googleMapsUrl)) {
    return googleMapsUrl;
  }

  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}

function buildFormState(user) {
  const profile = user.profile;

  return {
    user_full_name: user.user_full_name,
    user_phone: user.user_phone,
    user_email: user.user_email ?? '',
    user_role: ['admin', 'employee', 'agent', 'member'].includes(user.user_role)
      ? user.user_role
      : 'member',
    user_dob: profile?.user_dob ?? '',
    user_gender: profile?.user_gender ?? '',
    user_village: profile?.user_village ?? '',
    user_district: profile?.user_district ?? '',
  };
}

export default function UserDetails() {
  const { user_id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage ?? null,
  );
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    user_full_name: '',
    user_phone: '',
    user_email: '',
    user_role: 'member',
    user_dob: '',
    user_gender: '',
    user_village: '',
    user_district: '',
  });

  const loadUser = useCallback(async () => {
    if (!user_id) {
      setError('User not found');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchAdminUserById(user_id);
      setUser(response.data);
      setForm(buildFormState(response.data));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError('User not found');
      } else {
        setError('Unable to load user details');
      }
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [user_id]);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  useEffect(() => {
    const state = location.state;
    if (state?.openResetPassword) {
      setShowResetModal(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!successMessage) {
      return;
    }

    const timer = window.setTimeout(() => setSuccessMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!user) {
      return;
    }

    setIsSaving(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const response = await updateAdminUser(user.user_id, {
        user_full_name: form.user_full_name.trim(),
        user_phone: form.user_phone.trim(),
        user_email: form.user_email.trim() || null,
        user_role: form.user_role,
        user_dob: form.user_dob || undefined,
        user_gender: form.user_gender || undefined,
        user_village: form.user_village.trim() || undefined,
        user_district: form.user_district.trim() || undefined,
      });

      setUser(response.data);
      setForm(buildFormState(response.data));
      setIsEditing(false);
      setSuccessMessage('User updated successfully.');
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(formatApiErrors(err));
        setFieldErrors(getFieldErrors(err));
      } else {
        setFormError('Unable to update user. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusToggle = async () => {
    if (!user) {
      return;
    }

    setIsUpdatingStatus(true);

    try {
      const response = await updateAdminUserStatus(user.user_id, !user.user_is_active);
      setUser(response.data);
      setSuccessMessage(
        response.data.user_is_active ? 'User activated successfully.' : 'User deactivated successfully.',
      );
    } catch (err) {
      setFormError(err instanceof ApiError ? formatApiErrors(err) : 'Unable to update user status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleResetPassword = async (password, confirmation) => {
    if (!user) {
      return;
    }

    setIsResettingPassword(true);

    try {
      const response = await resetAdminUserPassword(user.user_id, {
        user_password: password,
        user_password_confirmation: confirmation,
      });
      setShowResetModal(false);
      setSuccessMessage(response.message);
    } catch (error) {
      throw error;
    } finally {
      setIsResettingPassword(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading user details..." />;
  }

  if (error || !user) {
    return (
      <div className="space-y-5">
        <Link to="/users" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-600">
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </Link>
        <div className="card p-12 text-center">
          <p className="text-sm text-neutral-500">{error ?? 'User not found'}</p>
        </div>
      </div>
    );
  }

  const profile = user.profile;
  const latitude = getLocationField(user, profile, 'user_latitude');
  const longitude = getLocationField(user, profile, 'user_longitude');
  const googleMapsUrl = buildGoogleMapsUrl(user, profile);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <Link to="/users" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-600 mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Users
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-neutral-900">{user.user_full_name}</h1>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[user.user_role_label] ?? 'bg-neutral-100 text-neutral-700'}`}>
              {user.user_role_label}
            </span>
            <span className={user.user_is_active ? 'badge-success' : 'badge-neutral'}>
              {user.user_is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <p className="text-sm text-neutral-500 mt-0.5">User ID: {user.user_id}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {!isEditing && (
            <>
              <button type="button" onClick={() => setIsEditing(true)} className="btn-secondary flex items-center gap-2 text-sm">
                <Pencil className="w-4 h-4" /> Edit User
              </button>
              <button type="button" onClick={() => setShowResetModal(true)} className="btn-secondary flex items-center gap-2 text-sm">
                <Key className="w-4 h-4" /> Reset Password
              </button>
              <button
                type="button"
                onClick={() => void handleStatusToggle()}
                disabled={isUpdatingStatus}
                className={user.user_is_active ? 'btn-danger flex items-center gap-2 text-sm disabled:opacity-60' : 'btn-success flex items-center gap-2 text-sm disabled:opacity-60'}
              >
                {user.user_is_active ? <Ban className="w-4 h-4" /> : <CircleCheck className="w-4 h-4" />}
                {isUpdatingStatus ? 'Updating...' : user.user_is_active ? 'Deactivate' : 'Activate'}
              </button>
            </>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="rounded-lg border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-700">
          {successMessage}
        </div>
      )}

      {formError && !isEditing && (
        <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {formError}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={(event) => void handleSave(event)} className="card p-6 space-y-6">
          {formError && (
            <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
              {formError}
            </div>
          )}

          <div>
            <h2 className="text-sm font-semibold text-neutral-800 mb-4">Edit User</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Full Name</label>
                <input type="text" value={form.user_full_name} onChange={(e) => updateField('user_full_name', e.target.value)} className="input-field" required />
                {fieldErrors.user_full_name && <p className="text-xs text-error-600 mt-1">{fieldErrors.user_full_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Phone</label>
                <input type="tel" value={form.user_phone} onChange={(e) => updateField('user_phone', e.target.value)} className="input-field" required />
                {fieldErrors.user_phone && <p className="text-xs text-error-600 mt-1">{fieldErrors.user_phone}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Email</label>
                <input type="email" value={form.user_email} onChange={(e) => updateField('user_email', e.target.value)} className="input-field" />
                {fieldErrors.user_email && <p className="text-xs text-error-600 mt-1">{fieldErrors.user_email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Role</label>
                <select value={form.user_role} onChange={(e) => updateField('user_role', e.target.value)} className="input-field">
                  {creatableRoles.map((role) => (
                    <option key={role.value} value={role.value}>{role.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Date of Birth</label>
                <input type="date" value={form.user_dob} onChange={(e) => updateField('user_dob', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Gender</label>
                <select value={form.user_gender} onChange={(e) => updateField('user_gender', e.target.value)} className="input-field">
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Village</label>
                <input type="text" value={form.user_village} onChange={(e) => updateField('user_village', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">District</label>
                <input type="text" value={form.user_district} onChange={(e) => updateField('user_district', e.target.value)} className="input-field" />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setForm(buildFormState(user));
                setFormError(null);
                setFieldErrors({});
              }}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="btn-primary text-sm disabled:opacity-60">
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <Accordion title="Basic Information" icon={<User className="w-5 h-5 text-primary-600" />} defaultOpen>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <DetailField label="Full Name" value={displayValue(user.user_full_name)} />
              <DetailField label="Phone" value={displayValue(user.user_phone)} />
              <DetailField label="Email" value={displayValue(user.user_email)} />
              <DetailField label="Role" value={displayValue(user.user_role_label)} />
              <DetailField label="Status" value={user.user_is_active ? 'Active' : 'Inactive'} />
            </div>
          </Accordion>

          <Accordion title="Profile Information" icon={<User className="w-5 h-5 text-primary-600" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <DetailField label="Date of Birth" value={formatUserDate(user.user_dob ?? profile?.user_dob)} />
              <DetailField label="Gender" value={displayValue(user.user_gender_label ?? profile?.user_gender_label)} />
            </div>
          </Accordion>

          <Accordion title="Location Information" icon={<MapPin className="w-5 h-5 text-primary-600" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <DetailField label="Village" value={displayValue(profile?.user_village)} />
              <OptionalDetailField label="Colony" value={getLocationField(user, profile, 'user_colony')} />
              <OptionalDetailField label="Road" value={getLocationField(user, profile, 'user_road')} />
              <OptionalDetailField label="Suburb" value={getLocationField(user, profile, 'user_suburb')} />
              <DetailField label="Mandal" value={displayValue(profile?.user_mandal)} />
              <DetailField label="District" value={displayValue(profile?.user_district)} />
              <OptionalDetailField label="State" value={getLocationField(user, profile, 'user_state')} />
              <OptionalDetailField label="Pincode" value={getLocationField(user, profile, 'user_pincode')} />
              <OptionalDetailField label="Country" value={getLocationField(user, profile, 'user_country')} />
              <DetailField label="Panchayati" value={displayValue(profile?.user_panchayati)} />
              <DetailField label="Authority" value={displayValue(profile?.user_authority)} />
              {hasCoordinates(latitude, longitude) && (
                <div className="sm:col-span-2 lg:col-span-3">
                  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 p-4 bg-neutral-50 rounded-lg border border-neutral-100">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
                      <DetailField label="Latitude" value={displayValue(latitude)} />
                      <DetailField label="Longitude" value={displayValue(longitude)} />
                    </div>
                    {googleMapsUrl && (
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary flex items-center gap-2 text-sm shrink-0 self-start sm:self-auto"
                      >
                        <MapPin className="w-4 h-4" />
                        View on Google Maps
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Accordion>

          <Accordion title="Registration Information" icon={<ClipboardList className="w-5 h-5 text-primary-600" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <DetailField label="Membership Type" value={displayValue(user.user_membership_type)} />
              <DetailField label="Roles" value={displayList(user.user_roles)} />
              <DetailField label="Professions" value={displayList(user.user_professions)} />
              <DetailField label="Media Sources" value={displayList(user.user_media_sources)} />
              <DetailField label="Social Media Sources" value={displayList(user.user_social_media_sources)} />
              <DetailField label="Other Roles" value={displayList(user.user_other_roles)} />
            </div>
          </Accordion>

          <Accordion title="Audit Information" icon={<Clock className="w-5 h-5 text-primary-600" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <DetailField label="Last Login" value={formatUserDateTime(user.user_last_login_at)} />
              <DetailField label="Created At" value={formatUserDateTime(user.user_created_at ?? user.created_at)} />
            </div>
          </Accordion>
        </div>
      )}

      <ResetPasswordModal
        userName={user.user_full_name}
        isOpen={showResetModal}
        isSubmitting={isResettingPassword}
        onClose={() => setShowResetModal(false)}
        onSubmit={handleResetPassword}
      />
    </div>
  );
}
