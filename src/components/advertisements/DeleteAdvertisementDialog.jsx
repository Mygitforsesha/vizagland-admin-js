import { TriangleAlert, X } from 'lucide-react';

export default function DeleteAdvertisementDialog({
  advertisement,
  isOpen,
  isDeleting,
  onClose,
  onConfirm,
}) {
  if (!isOpen || !advertisement) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-neutral-900">Delete Advertisement</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4 text-neutral-500" />
          </button>
        </div>

        <div className="flex items-start gap-3 mb-5">
          <div className="p-2 rounded-full bg-error-50">
            <AlertTriangle className="w-5 h-5 text-error-600" />
          </div>
          <div>
            <p className="text-sm text-neutral-700">
              Are you sure you want to delete{' '}
              <span className="font-semibold">{advertisement.advertisement_title}</span>?
            </p>
            <p className="text-xs text-neutral-500 mt-1">This action cannot be undone.</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm">
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => void onConfirm()}
            className="btn-danger flex-1 text-sm disabled:opacity-60"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
