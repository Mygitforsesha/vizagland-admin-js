import { useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { ApiError } from '../../services/api';
import { ADVERTISEMENT_TYPE_OPTIONS } from '../../utils/advertisementDisplay';
import { formatApiErrors, getFieldErrors } from '../../utils/apiErrors';

const defaultForm = {
  advertisement_title: '',
  advertisement_description: '',
  advertisement_type: 'banner',
  advertisement_redirect_url: '',
  advertisement_display_order: 0,
  advertisement_start_date: '',
  advertisement_end_date: '',
  advertisement_is_active: true,
};

function toFormValues(advertisement) {
  return {
    advertisement_title: advertisement.advertisement_title,
    advertisement_description: advertisement.advertisement_description,
    advertisement_type: advertisement.advertisement_type,
    advertisement_redirect_url: advertisement.advertisement_redirect_url,
    advertisement_display_order: advertisement.advertisement_display_order,
    advertisement_start_date: advertisement.advertisement_start_date ?? '',
    advertisement_end_date: advertisement.advertisement_end_date ?? '',
    advertisement_is_active: advertisement.advertisement_is_active,
  };
}

export default function AdvertisementFormModal({
  isOpen,
  isSubmitting,
  advertisement,
  onClose,
  onSubmit,
}) {
  const isEdit = advertisement !== null;
  const [form, setForm] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setForm(advertisement ? toFormValues(advertisement) : defaultForm);
    setImageFile(null);
    setImagePreview(advertisement?.advertisement_image_url ?? null);
    setErrorMessage(null);
    setFieldErrors({});
  }, [isOpen, advertisement]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setForm(defaultForm);
    setImageFile(null);
    setImagePreview(null);
    setErrorMessage(null);
    setFieldErrors({});
    onClose();
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);

    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setImagePreview(advertisement?.advertisement_image_url ?? null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    if (!isEdit && !imageFile) {
      setFieldErrors({ advertisement_image: 'Advertisement image is required.' });
      return;
    }

    try {
      await onSubmit(form, imageFile);
      handleClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(formatApiErrors(error));
        setFieldErrors(getFieldErrors(error));
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to save advertisement. Please try again.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
      <div className="relative card w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-neutral-900">
            {isEdit ? 'Edit Advertisement' : 'Create Advertisement'}
          </h2>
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
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Title <span className="text-error-600">*</span>
            </label>
            <input
              type="text"
              value={form.advertisement_title}
              onChange={(e) => setForm((prev) => ({ ...prev, advertisement_title: e.target.value }))}
              className="input-field"
              placeholder="Summer property promotion"
              required
            />
            {fieldErrors.advertisement_title && (
              <p className="text-xs text-error-600 mt-1">{fieldErrors.advertisement_title}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">Description</label>
            <textarea
              value={form.advertisement_description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, advertisement_description: e.target.value }))
              }
              className="input-field h-24 resize-none"
              placeholder="Optional description for internal reference"
            />
            {fieldErrors.advertisement_description && (
              <p className="text-xs text-error-600 mt-1">{fieldErrors.advertisement_description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Type <span className="text-error-600">*</span>
              </label>
              <select
                value={form.advertisement_type}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    advertisement_type: e.target.value,
                  }))
                }
                className="input-field"
                required
              >
                {ADVERTISEMENT_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldErrors.advertisement_type && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.advertisement_type}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={form.advertisement_display_order}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    advertisement_display_order: Number(e.target.value) || 0,
                  }))
                }
                className="input-field"
              />
              {fieldErrors.advertisement_display_order && (
                <p className="text-xs text-error-600 mt-1">
                  {fieldErrors.advertisement_display_order}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">Redirect URL</label>
            <input
              type="url"
              value={form.advertisement_redirect_url}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, advertisement_redirect_url: e.target.value }))
              }
              className="input-field"
              placeholder="https://example.com/promo"
            />
            {fieldErrors.advertisement_redirect_url && (
              <p className="text-xs text-error-600 mt-1">{fieldErrors.advertisement_redirect_url}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Start Date</label>
              <input
                type="date"
                value={form.advertisement_start_date}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, advertisement_start_date: e.target.value }))
                }
                className="input-field"
              />
              {fieldErrors.advertisement_start_date && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.advertisement_start_date}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">End Date</label>
              <input
                type="date"
                value={form.advertisement_end_date}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, advertisement_end_date: e.target.value }))
                }
                className="input-field"
              />
              {fieldErrors.advertisement_end_date && (
                <p className="text-xs text-error-600 mt-1">{fieldErrors.advertisement_end_date}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Image Upload {!isEdit && <span className="text-error-600">*</span>}
            </label>
            <div className="flex flex-col sm:flex-row gap-4">
              <label className="flex flex-col items-center justify-center w-full sm:w-48 h-32 border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-colors">
                <ImagePlus className="w-8 h-8 text-neutral-400 mb-2" />
                <span className="text-xs text-neutral-500 px-2 text-center">
                  {isEdit ? 'Replace image (optional)' : 'Upload image'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
              {imagePreview && (
                <div className="flex-1 flex items-center justify-center bg-neutral-50 rounded-lg border border-neutral-200 p-3 min-h-32">
                  <img
                    src={imagePreview}
                    alt="Advertisement preview"
                    className="max-h-28 max-w-full object-contain rounded"
                  />
                </div>
              )}
            </div>
            {fieldErrors.advertisement_image && (
              <p className="text-xs text-error-600 mt-1">{fieldErrors.advertisement_image}</p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-neutral-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-neutral-800">Active</p>
              <p className="text-xs text-neutral-500">Show this advertisement when eligible</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={form.advertisement_is_active}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, advertisement_is_active: e.target.checked }))
                }
              />
              <div className="w-10 h-5 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600" />
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose} className="btn-secondary flex-1 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1 text-sm disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isSubmitting && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Advertisement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
