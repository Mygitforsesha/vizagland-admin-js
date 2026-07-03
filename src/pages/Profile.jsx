import { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  Save,
  Key,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';
import { changeProfilePassword, getProfile, updateProfile } from '../services/profileService';
import { formatApiErrors, getFieldErrors } from '../utils/apiErrors';

function ProfileCardSkeleton() {
  return (
    <div className="card p-6 text-center animate-pulse">
      <div className="w-24 h-24 rounded-full bg-neutral-200 mx-auto" />
      <div className="h-5 w-32 bg-neutral-200 rounded mx-auto mt-4" />
      <div className="h-4 w-24 bg-neutral-200 rounded mx-auto mt-2" />
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="card p-6 space-y-4 animate-pulse">
      <div className="h-5 w-40 bg-neutral-200 rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-10 bg-neutral-200 rounded" />
        ))}
      </div>
    </div>
  );
}

const emptyPasswordForm = {
  current_password: '',
  new_password: '',
  new_password_confirmation: '',
};

export default function Profile() {
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [mandal, setMandal] = useState('');
  const [panchayati, setPanchayati] = useState('');
  const [registrationArea, setRegistrationArea] = useState('');
  const [authority, setAuthority] = useState('');

  const [profileErrors, setProfileErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);

  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const populateForm = useCallback((data) => {
    setFullName(data.user_full_name);
    setEmail(data.user_email ?? '');
    setDob(data.profile.user_dob ?? '');
    setGender(data.profile.user_gender ?? '');
    setVillage(data.profile.user_village ?? '');
    setDistrict(data.profile.user_district ?? '');
    setMandal(data.profile.user_mandal ?? '');
    setPanchayati(data.profile.user_panchayati ?? '');
    setRegistrationArea(data.profile.user_registration_area ?? '');
    setAuthority(data.profile.user_authority ?? '');
  }, []);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await getProfile();
      setProfile(response.data);
      populateForm(response.data);
    } catch {
      setProfile(null);
      setLoadError('Unable to load profile');
    } finally {
      setIsLoading(false);
    }
  }, [populateForm]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    setProfileErrors({});
    setIsUpdating(true);

    try {
      const response = await updateProfile({
        user_full_name: fullName,
        user_email: email || undefined,
        user_dob: dob || undefined,
        user_gender: gender || undefined,
        user_village: village || undefined,
        user_district: district || undefined,
        user_mandal: mandal || undefined,
        user_panchayati: panchayati || undefined,
        user_registration_area: registrationArea || undefined,
        user_authority: authority || undefined,
      });

      setProfile(response.data);
      populateForm(response.data);
      showToast(response.message || 'Profile updated successfully.', 'success');
    } catch (error) {
      if (error instanceof ApiError) {
        setProfileErrors(getFieldErrors(error));
        showToast(formatApiErrors(error), 'error');
      } else {
        showToast('Failed to update profile.', 'error');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordErrors({});
    setIsChangingPassword(true);

    try {
      const response = await changeProfilePassword(passwordForm);
      setPasswordForm(emptyPasswordForm);
      showToast(response.message || 'Password changed successfully.', 'success');
    } catch (error) {
      if (error instanceof ApiError) {
        setPasswordErrors(getFieldErrors(error));
        showToast(formatApiErrors(error), 'error');
      } else {
        showToast('Failed to change password.', 'error');
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Profile Settings</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Manage your account information</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <ProfileCardSkeleton />
          <div className="lg:col-span-2 space-y-5">
            <FormSkeleton />
            <FormSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Profile Settings</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Manage your account information</p>
        </div>
        <div className="card p-12 text-center">
          <p className="text-neutral-600 mb-4">{loadError ?? 'Unable to load profile'}</p>
          <button onClick={() => void loadProfile()} className="btn-primary inline-flex items-center gap-2 text-sm">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Profile Settings</h1>
        <p className="text-sm text-neutral-500 mt-0.5">Manage your account information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-6 text-center">
          <div className="relative inline-block">
            <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center mx-auto">
              <User className="w-10 h-10 text-primary-600" />
            </div>
            <button
              type="button"
              className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 transition-colors shadow-lg"
              aria-label="Change profile photo"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <h3 className="font-semibold text-neutral-800 mt-4">{profile.user_full_name}</h3>
          <p className="text-sm text-neutral-500">{profile.user_role_label}</p>
          {profile.user_email && (
            <p className="text-xs text-neutral-400 mt-1">{profile.user_email}</p>
          )}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <form onSubmit={handleUpdateProfile} className="card p-6">
            <h3 className="font-semibold text-neutral-800 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_full_name ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_full_name && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_full_name}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_email ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_email && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_email}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Mobile</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="tel"
                    value={profile.user_phone}
                    readOnly
                    className="input-field pl-9 bg-neutral-50 text-neutral-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Role</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={profile.user_role_label}
                    readOnly
                    className="input-field pl-9 bg-neutral-50 text-neutral-500"
                  />
                </div>
              </div>
            </div>

            <h3 className="font-semibold text-neutral-800 mt-6 mb-4">Profile Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="date"
                    value={dob}
                    onChange={(event) => setDob(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_dob ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_dob && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_dob}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(event) => setGender(event.target.value)}
                  className={`input-field ${profileErrors.user_gender ? 'border-error-500' : ''}`}
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
                {profileErrors.user_gender && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_gender}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Village</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={village}
                    onChange={(event) => setVillage(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_village ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_village && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_village}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">District</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={district}
                    onChange={(event) => setDistrict(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_district ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_district && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_district}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Mandal</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={mandal}
                    onChange={(event) => setMandal(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_mandal ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_mandal && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_mandal}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Panchayati</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={panchayati}
                    onChange={(event) => setPanchayati(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_panchayati ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_panchayati && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_panchayati}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Registration Area</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={registrationArea}
                    onChange={(event) => setRegistrationArea(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_registration_area ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_registration_area && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_registration_area}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Authority</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={authority}
                    onChange={(event) => setAuthority(event.target.value)}
                    className={`input-field pl-9 ${profileErrors.user_authority ? 'border-error-500' : ''}`}
                  />
                </div>
                {profileErrors.user_authority && (
                  <p className="text-xs text-error-600 mt-1">{profileErrors.user_authority}</p>
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={isUpdating}
              className="btn-primary flex items-center gap-2 text-sm mt-4 disabled:opacity-60"
            >
              {isUpdating ? (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Update Profile
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="card p-6">
            <h3 className="font-semibold text-neutral-800 mb-4">Change Password</h3>
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Current Password</label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={passwordForm.current_password}
                    onChange={(event) =>
                      setPasswordForm((prev) => ({ ...prev, current_password: event.target.value }))
                    }
                    className={`input-field pl-9 ${passwordErrors.current_password ? 'border-error-500' : ''}`}
                  />
                </div>
                {passwordErrors.current_password && (
                  <p className="text-xs text-error-600 mt-1">{passwordErrors.current_password}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">New Password</label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={passwordForm.new_password}
                    onChange={(event) =>
                      setPasswordForm((prev) => ({ ...prev, new_password: event.target.value }))
                    }
                    className={`input-field pl-9 ${passwordErrors.new_password ? 'border-error-500' : ''}`}
                  />
                </div>
                {passwordErrors.new_password && (
                  <p className="text-xs text-error-600 mt-1">{passwordErrors.new_password}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Confirm New Password</label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={passwordForm.new_password_confirmation}
                    onChange={(event) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        new_password_confirmation: event.target.value,
                      }))
                    }
                    className={`input-field pl-9 ${passwordErrors.new_password_confirmation ? 'border-error-500' : ''}`}
                  />
                </div>
                {passwordErrors.new_password_confirmation && (
                  <p className="text-xs text-error-600 mt-1">{passwordErrors.new_password_confirmation}</p>
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={isChangingPassword}
              className="btn-primary flex items-center gap-2 text-sm mt-4 disabled:opacity-60"
            >
              {isChangingPassword ? (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Key className="w-4 h-4" />
              )}
              Change Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
