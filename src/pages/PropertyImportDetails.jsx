import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileSpreadsheet, RefreshCw } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { fetchPropertyImportById } from '../services/propertyImportService';
import {
  downloadImportErrorReport,
  downloadImportSummaryReport,
  getImportProgressPercent,
  importStatusColors,
  isImportInProgress,
} from '../utils/propertyImportDisplay';
import { formatDateTime } from '../utils/propertyDisplay';

const POLL_INTERVAL_MS = 3000;

function SummaryCard({ 
  label,
  value,
  tone = 'neutral',
 }) {
  const toneClasses = {
    neutral: 'text-neutral-900', success, error, primary,
  };

  return (
    <div className="card p-4">
      <p className="text-xs font-medium text-neutral-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${toneClasses[tone]}`}>{value}</p>
    </div>
  );
}

export default function PropertyImportDetails() {
  const { property_import_job_id } = useParams();
  const { showToast } = useToast();

  const [importJob, setImportJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadImportJob = useCallback(
    async (showLoader = true) => {
      if (!property_import_job_id) {
        setError('Import ID is required.');
        setIsLoading(false);
        return;
      }

      if (showLoader) {
        setIsLoading(true);
      }
      setError(null);

      try {
        const response = await fetchPropertyImportById(property_import_job_id);
        setImportJob(response.data);
      } catch {
        setImportJob(null);
        setError('Unable to load import details');
      } finally {
        if (showLoader) {
          setIsLoading(false);
        }
      }
    },
    [property_import_job_id],
  );

  useEffect(() => {
    void loadImportJob();
  }, [loadImportJob]);

  const isActive = importJob ? isImportInProgress(importJob.property_import_status) : false;

  useEffect(() => {
    if (!isActive) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void loadImportJob(false);
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isActive, loadImportJob]);

  const handleDownloadErrors = () => {
    if (!importJob) {
      return;
    }

    if ((importJob.property_import_errors?.length ?? 0) === 0) {
      showToast('No validation errors to download.', 'warning');
      return;
    }

    downloadImportErrorReport(importJob);
    showToast('Error report downloaded.', 'success');
  };

  const handleDownloadSummary = () => {
    if (!importJob) {
      return;
    }

    downloadImportSummaryReport(importJob);
    showToast('Import summary downloaded.', 'success');
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading import details..." />;
  }

  if (error || !importJob) {
    return (
      <div className="card py-12 text-center">
        <p className="text-sm text-error-600">{error ?? 'Import job not found'}</p>
        <Link to="/property-imports" className="btn-secondary inline-flex mt-4 text-sm">
          Back to Property Imports
        </Link>
      </div>
    );
  }

  const progress = getImportProgressPercent(importJob);
  const isIndeterminate =
    importJob.property_import_status === 'processing' && progress === null;
  const errors = importJob.property_import_errors ?? [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link
            to="/property-imports"
            className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-primary-600 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Property Imports
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900">Import Details</h1>
          <div className="flex items-center flex-wrap gap-2 mt-2">
            <span className="text-sm text-neutral-500">Import #{importJob.property_import_job_id}</span>
            <span className={importStatusColors[importJob.property_import_status]}>
              {importJob.property_import_status_label}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadImportJob(false)}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary-50">
            <FileSpreadsheet className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="font-semibold text-neutral-900">{importJob.property_import_file_name}</p>
            <p className="text-sm text-neutral-500">
              Created by {importJob.created_by_user?.user_full_name ?? '—'} on{' '}
              {formatDateTime(importJob.created_at)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-neutral-700">Import Progress</span>
            <span className="text-neutral-500">
              {isIndeterminate ? 'Processing...' : `${progress ?? 0}%`}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-neutral-200 overflow-hidden">
            {isIndeterminate ? (
              <div className="h-full w-1/3 bg-primary-500 rounded-full animate-pulse" />
            ) : (
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  importJob.property_import_status === 'failed'
                    ? 'bg-error-500'
                    : importJob.property_import_status === 'partial'
                      ? 'bg-warning-500'
                      : importJob.property_import_status === 'completed'
                        ? 'bg-success-500'
                        : 'bg-primary-500'
                }`}
                style={{ width: `${progress ?? 0}%` }}
              />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryCard label="Total Rows" value={importJob.property_import_total_rows} />
        <SummaryCard
          label="Success Rows"
          value={importJob.property_import_success_rows}
          tone="success"
        />
        <SummaryCard
          label="Failed Rows"
          value={importJob.property_import_failed_rows}
          tone="error"
        />
        <SummaryCard label="Status" value={importJob.property_import_status_label} tone="primary" />
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-neutral-900 mb-4">Import Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-neutral-500">Started At</p>
            <p className="font-medium text-neutral-800">
              {formatDateTime(importJob.property_import_started_at)}
            </p>
          </div>
          <div>
            <p className="text-neutral-500">Completed At</p>
            <p className="font-medium text-neutral-800">
              {formatDateTime(importJob.property_import_completed_at)}
            </p>
          </div>
          <div>
            <p className="text-neutral-500">Created By</p>
            <p className="font-medium text-neutral-800">
              {importJob.created_by_user?.user_full_name ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-neutral-500">File Name</p>
            <p className="font-medium text-neutral-800 break-all">
              {importJob.property_import_file_name}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-5">
          <button
            type="button"
            onClick={handleDownloadErrors}
            disabled={errors.length === 0}
            className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Download className="w-4 h-4" /> Download Error Report
          </button>
          <button
            type="button"
            onClick={handleDownloadSummary}
            disabled={importJob.property_import_success_rows === 0}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Download className="w-4 h-4" /> Download Imported Records
          </button>
        </div>
        {importJob.property_import_success_rows > 0 && (
          <p className="text-xs text-neutral-500 mt-2">
            Imported records summary includes job metadata. View created properties in the Properties
            list.
          </p>
        )}
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-neutral-100">
          <h2 className="font-semibold text-neutral-900">Failed Rows &amp; Validation Errors</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {errors.length} error(s) recorded for this import
          </p>
        </div>

        {errors.length === 0 ? (
          <div className="py-10 text-center text-sm text-neutral-500">
            {isActive ? 'Import is still running...' : 'No validation errors recorded.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="table-header w-28">Row Number</th>
                  <th className="table-header">Validation Error</th>
                  <th className="table-header whitespace-nowrap">Recorded At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {errors.map((error) => (
                  <tr key={error.property_import_error_id} className="hover:bg-neutral-50/50">
                    <td className="table-cell font-medium">
                      {error.property_import_row_number || '—'}
                    </td>
                    <td className="table-cell text-error-700">{error.property_import_error_message}</td>
                    <td className="table-cell whitespace-nowrap">
                      {formatDateTime(error.property_import_error_created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
