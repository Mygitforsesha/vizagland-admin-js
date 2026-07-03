import { useState } from 'react';
import { X } from 'lucide-react';
import { ApiError } from '../../services/api';
import { formatApiErrors, getFieldErrors } from '../../utils/apiErrors';
import {
  PROPERTY_FIELD_DATA_TYPES,
  PROPERTY_FIELD_SECTIONS,
} from '../../utils/propertyFieldDisplay';

const defaultForm = {
  property_field_key: '',
  property_field_label: '',
  property_field_section: 'property_details',
  property_field_data_type: 'text',
  property_field_is_required: false,
  property_field_display_order: 0,
  property_field_is_active: true,
};

export default function AddPropertyFieldModal({
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(defaultForm);
  const [errorMessage, setErrorMessage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setForm(defaultForm);
    setErrorMessage(null);
    setFieldErrors({});
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    try {
      await onSubmit(form);
      setForm(defaultForm);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(formatApiErrors(error));
        setFieldErrors(getFieldErrors(error));
      } else {
        setErrorMessage('Unable to create field. Please try again.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
      <div className="relative card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-neutral-900">Add Field</h2>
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
              Field Key <span className="text-error-600">*</span>
            </label>
            <input
              type="text"
              value={form.property_field_key}
              onChange={(e) => setForm((prev) => ({ ...prev, property_field_key: e.target.value }))}
              placeholder="property_price"
              className="input-field"
              required
            />
            <p className="text-xs text-neutral-500 mt-1">Must start with property_ and use lowercase letters, numbers, or underscores.</p>
            {fieldErrors.property_field_key && (
              <p className="text-xs text-error-600 mt-1">{fieldErrors.property_field_key}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Field Label <span className="text-error-600">*</span>
            </label>
            <input
              type="text"
              value={form.property_field_label}
              onChange={(e) => setForm((prev) => ({ ...prev, property_field_label: e.target.value }))}
              placeholder="Property Price"
              className="input-field"
              required
            />
            {fieldErrors.property_field_label && (
              <p className="text-xs text-error-600 mt-1">{fieldErrors.property_field_label}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Section <span className="text-error-600">*</span>
              </label>
              <select
                value={form.property_field_section}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    property_field_section: e.target.value,
                  }))
                }
                className="input-field"
                required
              >
                {PROPERTY_FIELD_SECTIONS.map((section) => (
                  <option key={section.value} value={section.value}>
                    {section.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Data Type <span className="text-error-600">*</span>
              </label>
              <select
                value={form.property_field_data_type}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    property_field_data_type: e.target.value,
                  }))
                }
                className="input-field"
                required
              >
                {PROPERTY_FIELD_DATA_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">Display Order</label>
            <input
              type="number"
              min={0}
              value={form.property_field_display_order ?? 0}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  property_field_display_order: Number(e.target.value),
                }))
              }
              className="input-field"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-neutral-800">Required Field</p>
              <p className="text-xs text-neutral-500">Users must fill this field when posting a property</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={form.property_field_is_required ?? false}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, property_field_is_required: e.target.checked }))
                }
              />
              <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-neutral-800">Active</p>
              <p className="text-xs text-neutral-500">Show this field in property forms</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={form.property_field_is_active ?? true}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, property_field_is_active: e.target.checked }))
                }
              />
              <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose} className="btn-secondary flex-1 text-sm">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 text-sm disabled:opacity-60">
              {isSubmitting ? 'Adding...' : 'Add Field'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
