import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  History,
  RefreshCw,
  Upload,
} from 'lucide-react';
import PropertyImportUploadZone from '../components/propertyImports/PropertyImportUploadZone';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';
import {
  downloadPropertyImportTemplate,
  fetchPropertyImports,
  uploadPropertyImport,
} from '../services/propertyImportService';
import { formatApiErrors } from '../utils/apiErrors';
import {
  getImportProgressPercent,
  importStatusColors,
  isImportInProgress,
  isImportTerminal,
} from '../utils/propertyImportDisplay';
import { formatDateTime } from '../utils/propertyDisplay';

const PER_PAGE = 20;
const POLL_INTERVAL_MS = 3000;

function ImportProgressBar({  job  }) {
  const progress = getImportProgressPercent(job);
  const isIndeterminate = job.property_import_status === 'processing' && progress === null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-neutral-800">{job.property_import_file_name}</span>
        <span className={importStatusColors[job.property_import_status]}>
          {job.property_import_status_label}
        </span>
      </div>
      <div className="h-2 rounded-full bg-neutral-200 overflow-hidden">
        {isIndeterminate ? (
          <div className="h-full w-1/3 bg-primary-500 rounded-full animate-pulse" />
        ) : (
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              job.property_import_status === 'failed'
                ? 'bg-error-500'
                : job.property_import_status === 'partial'
                  ? 'bg-warning-500'
                  : 'bg-primary-500'
            }`}
            style={{ width: `${progress ?? 0}%` }}
          />
        )}
      </div>
      <p className="text-xs text-neutral-500">
        {job.property_import_status === 'pending'
          ? 'Waiting to start processing...'
          : job.property_import_status === 'processing'
            ? 'Import in progress...'
            : `${job.property_import_success_rows} succeeded, ${job.property_import_failed_rows} failed`}
      </p>
    </div>
  );
}

export default function PropertyImports() {
  const { showToast } = useToast();
  const historyRef = useRef(null);
  const uploadRef = useRef(null);

  const [imports, setImports] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [trackingJobId, setTrackingJobId] = useState(null);

  const loadImports = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const response = await fetchPropertyImports({ page, per_page: 20 });
      setImports(response.data.items);
      setPagination(response.data.pagination);
    } catch {
      setImports([]);
      setPagination(null);
      setError('Unable to load import history');
    } finally {
      if (showLoader) {
        setIsLoading(false);
      }
    }
  }, [page]);

  useEffect(() => {
    void loadImports();
  }, [loadImports]);

  const hasActiveImports = imports.some((job) => isImportInProgress(job.property_import_status));

  useEffect(() => {
    if (!hasActiveImports && trackingJobId === null) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void loadImports(false);
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [hasActiveImports, trackingJobId, loadImports]);

  const trackingJob = imports.find((job) => job.property_import_job_id === trackingJobId) ?? null;

  useEffect(() => {
    if (trackingJob && isImportTerminal(trackingJob.property_import_status)) {
      setTrackingJobId(null);
    }
  }, [trackingJob]);

  const handleDownloadTemplate = async () => {
    setIsDownloadingTemplate(true);

    try {
      await downloadPropertyImportTemplate();
      showToast('Template downloaded successfully.', 'success');
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Failed to download template.';
      showToast(message, 'error');
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleUpload = async (file) => {
    setIsUploading(true);

    try {
      const response = await uploadPropertyImport(file);
      showToast(response.message || 'Property import queued successfully.', 'success');
      setTrackingJobId(response.data.property_import_job_id);
      setPage(1);
      await loadImports(false);
      historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Failed to upload import file.';
      showToast(message, 'error');
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const currentPage = pagination?.current_page ?? 1;
  const totalPages = pagination?.last_page ?? 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Property Imports</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Bulk upload properties from Excel or CSV files
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isDownloadingTemplate}
            onClick={() => void handleDownloadTemplate()}
            className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {isDownloadingTemplate ? 'Downloading...' : 'Download Template'}
          </button>
          <button
            type="button"
            onClick={() => uploadRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Upload className="w-4 h-4" /> Upload Excel
          </button>
          <button
            type="button"
            onClick={() => historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <History className="w-4 h-4" /> View Import History
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {error}
        </div>
      )}

      <div ref={uploadRef} className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary-50">
            <FileSpreadsheet className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h2 className="font-semibold text-neutral-900">Upload Property File</h2>
            <p className="text-sm text-neutral-500">
              Use the template format for correct column headers
            </p>
          </div>
        </div>

        <PropertyImportUploadZone isUploading={isUploading} onUpload={handleUpload} />
      </div>

      {trackingJob && isImportInProgress(trackingJob.property_import_status) && (
        <div className="card p-5 border-primary-200 bg-primary-50/30">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-semibold text-neutral-900">Current Import</h2>
            <button
              type="button"
              onClick={() => void loadImports(false)}
              className="btn-secondary flex items-center gap-2 text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
            </button>
          </div>
          <ImportProgressBar job={trackingJob} />
        </div>
      )}

      <div ref={historyRef} className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 p-4 border-b border-neutral-100">
          <div>
            <h2 className="font-semibold text-neutral-900">Import History</h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              {pagination ? `${pagination.total} import job(s)` : 'Recent uploads'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadImports()}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading import history..." />
        ) : imports.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-neutral-500">No import jobs found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="table-header whitespace-nowrap">Import ID</th>
                  <th className="table-header whitespace-nowrap">File Name</th>
                  <th className="table-header whitespace-nowrap">Total Rows</th>
                  <th className="table-header whitespace-nowrap">Success Rows</th>
                  <th className="table-header whitespace-nowrap">Failed Rows</th>
                  <th className="table-header whitespace-nowrap">Status</th>
                  <th className="table-header whitespace-nowrap">Created By</th>
                  <th className="table-header whitespace-nowrap">Created Date</th>
                  <th className="table-header whitespace-nowrap">Completed Date</th>
                  <th className="table-header w-[72px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {imports.map((job) => (
                  <tr key={job.property_import_job_id} className="hover:bg-neutral-50/50">
                    <td className="table-cell font-medium">{job.property_import_job_id}</td>
                    <td className="table-cell max-w-[220px] truncate">{job.property_import_file_name}</td>
                    <td className="table-cell">{job.property_import_total_rows}</td>
                    <td className="table-cell text-success-700 font-medium">
                      {job.property_import_success_rows}
                    </td>
                    <td className="table-cell text-error-600 font-medium">
                      {job.property_import_failed_rows}
                    </td>
                    <td className="table-cell">
                      <span className={importStatusColors[job.property_import_status]}>
                        {job.property_import_status_label}
                      </span>
                    </td>
                    <td className="table-cell whitespace-nowrap">
                      {job.created_by_user?.user_full_name ?? '—'}
                    </td>
                    <td className="table-cell whitespace-nowrap">
                      {formatDateTime(job.created_at)}
                    </td>
                    <td className="table-cell whitespace-nowrap">
                      {formatDateTime(job.property_import_completed_at)}
                    </td>
                    <td className="table-cell">
                      <Link
                        to={`/property-imports/${job.property_import_job_id}`}
                        className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        <Eye className="w-4 h-4" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <p className="text-sm text-neutral-500">
            Page {currentPage} of {totalPages} ({pagination.total} total)
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="btn-secondary p-2 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-neutral-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="btn-secondary p-2 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
