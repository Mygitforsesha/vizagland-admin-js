import {
  Pause,
  RotateCcw,
  Send,
  BadgeCheck,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { getPropertyListActions } from '../../utils/propertyTable';
import { statusLabels } from '../../utils/propertyDisplay';

export default function PropertyReviewActionBar({
  recordType,
  status,
  isProcessing,
  onApprove,
  onReject,
  onHold,
  onRestore,
  onSubmitForReview,
  onResolve,
}) {
  const actions = getPropertyListActions(recordType, status);

  if (actions.isReadOnlyOriginal) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-600 max-w-md">
        Original Properties are read-only and cannot be reviewed. Open the linked VizagLand Copy
        to approve, reject, or resolve.
      </div>
    );
  }

  const hasActions =
    actions.showApprove ||
    actions.showReject ||
    actions.showResolve ||
    actions.showArchive ||
    actions.showRestore ||
    actions.showSubmitForReview;

  if (!hasActions) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-600 max-w-md">
        No review actions are available while status is{' '}
        <span className="font-medium">{statusLabels[status] ?? status}</span>.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2 flex-wrap justify-end">
        {actions.showSubmitForReview && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onSubmitForReview}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Send className="w-4 h-4" /> Submit for Review
          </button>
        )}
        {actions.showApprove && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onApprove}
            className="btn-success flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <CheckCircle className="w-4 h-4" /> Approve
          </button>
        )}
        {actions.showReject && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onReject}
            className="btn-danger flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <XCircle className="w-4 h-4" /> Reject
          </button>
        )}
        {actions.showResolve && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onResolve}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <BadgeCheck className="w-4 h-4" />
            Resolve Property
          </button>
        )}
        {actions.showArchive && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onHold}
            className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Pause className="w-4 h-4" /> Hold
          </button>
        )}
        {actions.showRestore && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onRestore}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <RotateCcw className="w-4 h-4" /> Restore
          </button>
        )}
      </div>
      {actions.showSubmitForReview && (
        <p className="text-xs text-neutral-500 text-right max-w-md">
          Submit for review to move this property to Pending Review. Approve, Reject, and
          Resolve require eligible statuses on the server.
        </p>
      )}
    </div>
  );
}
