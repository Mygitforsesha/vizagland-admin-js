import { X } from 'lucide-react';

export default function DeactivateFieldDialog({
  fieldLabel,
  isOpen,
  isSubmitting,
  onClose,
  onConfirm,
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-neutral-900">Deactivate Field</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4 text-neutral-500" />
          </button>
        </div>

        <p className="text-sm text-neutral-600 mb-2">
          Deactivate <span className="font-medium text-neutral-800">{fieldLabel}</span>?
        </p>
        <p className="text-sm text-neutral-500 mb-6">
          This field will no longer appear in property forms.
        </p>

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm">
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void onConfirm()}
            className="btn-danger flex-1 text-sm disabled:opacity-60"
          >
            {isSubmitting ? 'Deactivating...' : 'Deactivate'}
          </button>
        </div>
      </div>
    </div>
  );
}
