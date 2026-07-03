import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  File,
  Clock,
  Search,
  RefreshCw,
} from 'lucide-react';
import { ExportHistorySkeleton } from '../components/ui/ExportSkeleton';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';
import { createExport, downloadExport, listExports } from '../services/exportService';
import { formatApiErrors } from '../utils/apiErrors';
import {
  exportFormatColors,
  exportStatusColors,
  formatFileSize,
  resolveDateRangePreset,
} from '../utils/exportDisplay';
import { formatDateTime } from '../utils/propertyDisplay';

const formatIcons = {
  xlsx: FileSpreadsheet,
  pdf: FileText,
  csv: File,
};

const exportTypeOptions = [
  { value: 'properties', label: 'Properties' },
  { value: 'users', label: 'Users' },
  { value: 'duplicates', label: 'Duplicates' },
  { value: 'activity_logs', label: 'Activity Logs' },
  { value: 'dashboard_summary', label: 'Dashboard Summary' },
];

export default function Downloads() {
  const { showToast } = useToast();

  const [exports, setExports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [pendingExportId, setPendingExportId] = useState(null);
  const [creatingFormat, setCreatingFormat] = useState(null);

  const [customType, setCustomType] = useState('properties');
  const [customDatePreset, setCustomDatePreset] = useState('last_30_days');
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');
  const [customFormat, setCustomFormat] = useState('xlsx');
  const [isGenerating, setIsGenerating] = useState(false);

  const loadExports = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await listExports({ per_page: 100 });
      setExports(response.data.data);
    } catch {
      setExports([]);
      setError('Unable to load export history');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadExports();
  }, [loadExports]);

  const filteredExports = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return exports;
    }

    return exports.filter((job) => {
      const fileName = job.export_job_file_name?.toLowerCase() ?? '';
      const typeLabel = job.export_job_format_label.toLowerCase();
      const userName = job.generated_by_user?.user_full_name.toLowerCase() ?? '';
      const statusLabel = job.export_job_status_label.toLowerCase();

      return (
        fileName.includes(query) ||
        typeLabel.includes(query) ||
        userName.includes(query) ||
        statusLabel.includes(query)
      );
    });
  }, [exports, searchTerm]);

  const handleQuickExport = async (format) => {
    setCreatingFormat(format);

    try {
      const response = await createExport({
        export_type: 'properties',
        export_format: format,
      });
      showToast(response.message || 'Export generated successfully.', 'success');
      await loadExports();
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Failed to create export';
      showToast(message, 'error');
    } finally {
      setCreatingFormat(null);
    }
  };

  const handleCustomExport = async () => {
    setIsGenerating(true);

    try {
      const presetDates =
        customDatePreset === 'custom'
          ? { date_from: customDateFrom || undefined, date_to: customDateTo || undefined }
          : resolveDateRangePreset(customDatePreset);

      const response = await createExport({
        export_type: customType,
        export_format: customFormat,
        ...presetDates,
      });
      showToast(response.message || 'Export generated successfully.', 'success');
      await loadExports();
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Failed to generate export';
      showToast(message, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (exportJob) => {
    if (exportJob.export_job_status !== 'completed') {
      showToast('Export is not ready for download yet.', 'warning');
      return;
    }

    setPendingExportId(exportJob.export_job_id);

    try {
      await downloadExport(exportJob.export_job_id);
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Failed to download export';
      showToast(message, 'error');
    } finally {
      setPendingExportId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Downloads & Export</h1>
        <p className="text-sm text-neutral-500 mt-0.5">Export data and manage download history</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => void handleQuickExport('xlsx')}
          disabled={creatingFormat !== null}
          className="card p-5 hover:shadow-md transition-all text-left group disabled:opacity-60"
        >
          <div className="w-12 h-12 rounded-xl bg-success-50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FileSpreadsheet className="w-6 h-6 text-success-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-1">Export to Excel</h3>
          <p className="text-xs text-neutral-500">
            {creatingFormat === 'xlsx' ? 'Generating export...' : 'Download all properties as .xlsx file'}
          </p>
        </button>
        <button
          type="button"
          onClick={() => void handleQuickExport('pdf')}
          disabled={creatingFormat !== null}
          className="card p-5 hover:shadow-md transition-all text-left group disabled:opacity-60"
        >
          <div className="w-12 h-12 rounded-xl bg-error-50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6 text-error-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-1">Export to PDF</h3>
          <p className="text-xs text-neutral-500">
            {creatingFormat === 'pdf' ? 'Generating export...' : 'Generate formatted PDF report'}
          </p>
        </button>
        <button
          type="button"
          onClick={() => void handleQuickExport('csv')}
          disabled={creatingFormat !== null}
          className="card p-5 hover:shadow-md transition-all text-left group disabled:opacity-60"
        >
          <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <File className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-1">Export to CSV</h3>
          <p className="text-xs text-neutral-500">
            {creatingFormat === 'csv' ? 'Generating export...' : 'Download raw data as .csv file'}
          </p>
        </button>
        <button type="button" className="card p-5 hover:shadow-md transition-all text-left group">
          <div className="w-12 h-12 rounded-xl bg-warning-50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6 text-warning-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-1">Scheduled Exports</h3>
          <p className="text-xs text-neutral-500">Configure automatic exports</p>
        </button>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-neutral-800 mb-4">Custom Export</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Data Type</label>
            <select
              value={customType}
              onChange={(event) => setCustomType(event.target.value)}
              className="input-field"
            >
              {exportTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Date Range</label>
            <select
              value={customDatePreset}
              onChange={(event) => setCustomDatePreset(event.target.value)}
              className="input-field"
            >
              <option value="last_7_days">Last 7 days</option>
              <option value="last_30_days">Last 30 days</option>
              <option value="last_3_months">Last 3 months</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">Format</label>
            <select
              value={customFormat}
              onChange={(event) => setCustomFormat(event.target.value)}
              className="input-field"
            >
              <option value="xlsx">Excel (.xlsx)</option>
              <option value="pdf">PDF</option>
              <option value="csv">CSV</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => void handleCustomExport()}
              disabled={isGenerating}
              className="btn-primary w-full flex items-center justify-center gap-2 text-sm disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {isGenerating ? 'Generating...' : 'Generate Export'}
            </button>
          </div>
        </div>
        {customDatePreset === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">From</label>
              <input
                type="date"
                value={customDateFrom}
                onChange={(event) => setCustomDateFrom(event.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">To</label>
              <input
                type="date"
                value={customDateTo}
                onChange={(event) => setCustomDateTo(event.target.value)}
                className="input-field"
                min={customDateFrom || undefined}
              />
            </div>
          </div>
        )}
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-neutral-100 flex items-center justify-between flex-wrap gap-3">
          <h3 className="font-semibold text-neutral-800">Download History</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search downloads..."
              className="input-field pl-9 w-48"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="table-header">File Name</th>
                <th className="table-header">Type</th>
                <th className="table-header">Size</th>
                <th className="table-header">Generated By</th>
                <th className="table-header">Date</th>
                <th className="table-header">Status</th>
                <th className="table-header">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {isLoading ? (
                <ExportHistorySkeleton />
              ) : error ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <p className="text-neutral-600 mb-4">{error}</p>
                    <button
                      type="button"
                      onClick={() => void loadExports()}
                      className="btn-primary inline-flex items-center gap-2 text-sm"
                    >
                      <RefreshCw className="w-4 h-4" /> Retry
                    </button>
                  </td>
                </tr>
              ) : filteredExports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-neutral-500">
                    No exports found
                  </td>
                </tr>
              ) : (
                filteredExports.map((job) => {
                  const Icon = formatIcons[job.export_job_format] || File;
                  const isDownloading = pendingExportId === job.export_job_id;

                  return (
                    <tr key={job.export_job_id} className="hover:bg-neutral-50 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-neutral-500" />
                          <span className="font-medium">
                            {job.export_job_file_name ?? `${job.export_job_type_label} export`}
                          </span>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            exportFormatColors[job.export_job_format]
                          }`}
                        >
                          {job.export_job_format_label}
                        </span>
                      </td>
                      <td className="table-cell text-neutral-500">
                        {formatFileSize(job.export_job_file_size)}
                      </td>
                      <td className="table-cell">
                        {job.generated_by_user?.user_full_name ?? '—'}
                      </td>
                      <td className="table-cell text-neutral-500">
                        {formatDateTime(job.export_job_created_at)}
                      </td>
                      <td className="table-cell">
                        <span className={exportStatusColors[job.export_job_status]}>
                          {job.export_job_status_label}
                        </span>
                      </td>
                      <td className="table-cell">
                        <button
                          type="button"
                          onClick={() => void handleDownload(job)}
                          disabled={job.export_job_status !== 'completed' || isDownloading}
                          className="btn-secondary text-xs py-1 px-2.5 flex items-center gap-1 disabled:opacity-50"
                        >
                          <Download className="w-3 h-3" />
                          {isDownloading ? 'Downloading...' : 'Download'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
