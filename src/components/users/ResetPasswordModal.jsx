import { useState } from 'react';
import { X } from 'lucide-react';
import { ApiError } from '../../services/api';
import { formatApiErrors, getFieldErrors } from '../../utils/apiErrors';

export default function ResetPasswordModal({
  userName,
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setPassword('');
    setConfirmation('');
    setErrorMessage(null);
    setFieldErrors({});
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    try {
      await onSubmit(password, confirmation);
      setPassword('');
      setConfirmation('');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(formatApiErrors(error));
        setFieldErrors(getFieldErrors(error));
      } else {
        setErrorMessage('Unable to reset password. Please try again.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
      <div className="relative card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">Reset Password</h2>
            <p className="text-sm text-neutral-500 mt-0.5">Set a new password for {userName}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4 text-neutral-500" />
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose} className="btn-secondary flex-1 text-sm">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 text-sm disabled:opacity-60">
              {isSubmitting ? 'Saving...' : 'Reset Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
