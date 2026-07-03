import { useState } from 'react';
import { X } from 'lucide-react';
import { ApiError } from '../../services/api';
import { formatApiErrors, getFieldErrors } from '../../utils/apiErrors';

const modalConfig = {
  approve: {
    title: 'Approve Property',
    label: 'Review Remarks',
    fieldName: 'property_review_remarks',
    placeholder: 'Optional remarks for approval...',
    required: false,
    submitLabel: 'Approve',
    submitClass: 'btn-success',
  },
  reject: {
    title: 'Reject Property',
    label: 'Rejection Reason',
    fieldName: 'property_rejected_reason',
    placeholder: 'Enter reason for rejection...',
    required: true,
    submitLabel: 'Reject',
    submitClass: 'btn-error',
  },
  archive: {
    title: 'Archive Property',
    label: 'Archive Reason',
    fieldName: 'property_archived_reason',
    placeholder: 'Enter reason for archiving...',
    required: true,
    submitLabel: 'Archive',
    submitClass: 'btn-secondary',
  },
  resolve: {
    title: 'Resolve Property',
    description: 'Mark this property as resolved after addressing review feedback.',
    label: 'Resolution Remarks',
    fieldName: 'property_resolution_remarks',
    placeholder: 'Enter resolution remarks...',
    required: true,
    submitLabel: 'Resolve',
    submitClass: 'btn-primary',
  },
};

export default function PropertyReviewActionModal({
  action,
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [value, setValue] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [fieldError, setFieldError] = useState(null);

  const config = modalConfig[action];

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setValue('');
    setErrorMessage(null);
    setFieldError(null);
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldError(null);

    if (config.required && !value.trim()) {
      setFieldError(`${config.label} is required.`);
      return;
    }

    try {
      await onSubmit(value.trim());
      setValue('');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(formatApiErrors(error));
        const fieldErrors = getFieldErrors(error);
        setFieldError(fieldErrors[config.fieldName] ?? null);
      } else {
        setErrorMessage('Unable to process request. Please try again.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
      <div className="relative card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-neutral-900">{config.title}</h2>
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

        {config.description && (
          <p className="text-sm text-neutral-600 mb-4">{config.description}</p>
        )}

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              {config.label}
              {config.required && <span className="text-error-600"> *</span>}
            </label>
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={config.placeholder}
              className="input-field h-28 resize-none"
              required={config.required}
            />
            {fieldError && <p className="text-xs text-error-600 mt-1">{fieldError}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose} className="btn-secondary flex-1 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`${config.submitClass} flex-1 text-sm disabled:opacity-60 flex items-center justify-center gap-2`}
            >
              {isSubmitting && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
              {isSubmitting ? 'Processing...' : config.submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
