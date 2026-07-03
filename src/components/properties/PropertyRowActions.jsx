import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Eye,
  Pause,
  RotateCcw,
  MoreVertical,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { getPropertyListActions } from '../../utils/propertyTable';

export default function PropertyRowActions({
  property,
  isOpen,
  isProcessing,
  onToggle,
  onAction,
}) {
  const actions = getPropertyListActions(property.property_record_type, property.property_status);

  const hasMenuActions =
    actions.showApprove ||
    actions.showReject ||
    actions.showResolve ||
    actions.showArchive ||
    actions.showRestore;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        disabled={isProcessing}
        className="p-1.5 rounded-md hover:bg-neutral-100 transition-colors disabled:opacity-60"
      >
        <MoreVertical className="w-4 h-4 text-neutral-500" />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-8 z-10 w-52 bg-white rounded-lg shadow-lg border border-neutral-200 py-1">
          {actions.showView && (
            <Link
              to={`/properties/${property.property_id}`}
              className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 flex items-center gap-2"
            >
              <Eye className="w-4 h-4 text-neutral-500" /> View
            </Link>
          )}
          {actions.showApprove && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onAction('approve')}
              className="w-full text-left px-3 py-2 text-sm hover:bg-success-50 text-success-700 flex items-center gap-2 disabled:opacity-60"
            >
              <CheckCircle className="w-4 h-4" /> Approve
            </button>
          )}
          {actions.showReject && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onAction('reject')}
              className="w-full text-left px-3 py-2 text-sm hover:bg-error-50 text-error-600 flex items-center gap-2 disabled:opacity-60"
            >
              <XCircle className="w-4 h-4" /> Reject
            </button>
          )}
          {actions.showResolve && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onAction('resolve')}
              className="w-full text-left px-3 py-2 text-sm hover:bg-success-50 text-success-700 flex items-center gap-2 disabled:opacity-60"
            >
              <BadgeCheck className="w-4 h-4" /> Resolve
            </button>
          )}
          {actions.showArchive && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onAction('archive')}
              className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 flex items-center gap-2 disabled:opacity-60"
            >
              <Pause className="w-4 h-4 text-neutral-500" /> Deactivate / Archive
            </button>
          )}
          {actions.showRestore && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onAction('restore')}
              className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50 flex items-center gap-2 disabled:opacity-60"
            >
              <RotateCcw className="w-4 h-4 text-neutral-500" /> Restore
            </button>
          )}
          {!hasMenuActions && actions.isReadOnlyOriginal && (
            <p className="px-3 py-2 text-xs text-neutral-500">Original records are read-only.</p>
          )}
        </div>
      )}
    </div>
  );
}
