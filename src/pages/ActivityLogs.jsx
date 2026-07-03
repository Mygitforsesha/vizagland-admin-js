import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Download, ChevronLeft, ChevronRight, RefreshCw, MapPin } from 'lucide-react';
import { ActivityLogTableSkeleton } from '../components/ui/ActivityLogSkeleton';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { ApiError } from '../services/api';
import { exportActivityLogs, fetchActivityLogs } from '../services/activityLogService';
import {
  ACTIVITY_LOG_TYPE_OPTIONS,
  activityLogTypeColors,
  buildActivityLogGoogleMapsUrl,
  getActivityLogDetailPath,
  getActivityLogLocationLabel,
  getActivityLogLocationTooltip,
  hasActivityLogCoordinates,
  hasActivityLogLocation,
  normalizeActivityLogRow,
} from '../utils/activityLogDisplay';
import { formatApiErrors } from '../utils/apiErrors';
import { formatDateTime } from '../utils/propertyDisplay';

function ActivityLogLocationCell({ log }) {
  const normalizedLog = normalizeActivityLogRow(log);
  const locationLabel = getActivityLogLocationLabel(normalizedLog);
  const hasCoordinates = hasActivityLogCoordinates(normalizedLog);
  const mapUrl = buildActivityLogGoogleMapsUrl(normalizedLog);

  if (!hasActivityLogLocation(normalizedLog)) {
    return '—';
  }

  const displayText = locationLabel
    ?? `${normalizedLog.activity_log_latitude}, ${normalizedLog.activity_log_longitude}`;
  const tooltip = getActivityLogLocationTooltip(normalizedLog, displayText);

  if (!hasCoordinates || !mapUrl) {
    return (
      <span className="block max-w-[200px] truncate text-sm" title={tooltip}>
        {displayText}
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1.5 min-w-0 max-w-[200px]">
      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={tooltip}
        onClick={(event) => event.stopPropagation()}
        className="truncate text-sm text-primary-600 hover:text-primary-700 hover:underline"
      >
        {displayText}
      </a>
      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={tooltip}
        aria-label="View on Google Maps"
        onClick={(event) => event.stopPropagation()}
        className="shrink-0 text-primary-600 hover:text-primary-700"
      >
        <MapPin className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}

export default function ActivityLogs() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [typeFilter, setTypeFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const debouncedSearch = useDebounce(searchTerm);

  const listParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      activity_log_type: typeFilter !== 'All' ? typeFilter : undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
      page,
      per_page: 20,
    }),
    [debouncedSearch, typeFilter, dateFrom, dateTo, page],
  );

  const exportParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      activity_log_type: typeFilter !== 'All' ? typeFilter : undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    }),
    [debouncedSearch, typeFilter, dateFrom, dateTo],
  );

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, typeFilter, dateFrom, dateTo]);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchActivityLogs(listParams);
      setLogs(response.data);
      setPagination(response.pagination);
    } catch {
      setLogs([]);
      setPagination(null);
      setError('Unable to load activity logs');
    } finally {
      setIsLoading(false);
    }
  }, [listParams]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      await exportActivityLogs(exportParams);
      showToast('Activity logs exported successfully.', 'success');
    } catch (err) {
      const message = err instanceof ApiError ? formatApiErrors(err) : 'Failed to export activity logs';
      showToast(message, 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleRowClick = (log) => {
    const path = getActivityLogDetailPath(log.activity_log_entity_type, log.activity_log_entity_id);

    if (path) {
      navigate(path);
    }
  };

  const currentPage = pagination?.current_page ?? 1;
  const totalPages = pagination?.last_page ?? 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Activity Logs</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Track all admin actions and system events</p>
        </div>
        <button
          type="button"
          onClick={() => void handleExport()}
          disabled={isExporting}
          className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-60"
        >
          <Download className="w-4 h-4" />
          {isExporting ? 'Exporting...' : 'Export Logs'}
        </button>
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search activity..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="input-field w-auto"
          >
            <option value="All">All Types</option>
            {ACTIVITY_LOG_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className="input-field w-auto"
            aria-label="Date from"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className="input-field w-auto"
            aria-label="Date to"
            min={dateFrom || undefined}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="table-header">#</th>
                <th className="table-header">User</th>
                <th className="table-header">Action</th>
                <th className="table-header">Type</th>
                <th className="table-header">Timestamp</th>
                <th className="table-header">Location</th>
                <th className="table-header">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {isLoading ? (
                <ActivityLogTableSkeleton />
              ) : error ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <p className="text-neutral-600 mb-4">{error}</p>
                    <button
                      type="button"
                      onClick={() => void loadLogs()}
                      className="btn-primary inline-flex items-center gap-2 text-sm"
                    >
                      <RefreshCw className="w-4 h-4" /> Retry
                    </button>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-neutral-500">
                    No activity found
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const detailPath = getActivityLogDetailPath(
                    log.activity_log_entity_type,
                    log.activity_log_entity_id,
                  );
                  const userName = log.activity_log_user_name ?? 'System';

                  return (
                    <tr
                      key={log.activity_log_id}
                      onClick={() => handleRowClick(log)}
                      className={`transition-colors ${
                        detailPath ? 'hover:bg-neutral-50 cursor-pointer' : 'hover:bg-neutral-50'
                      }`}
                    >
                      <td className="table-cell text-neutral-400">{log.activity_log_id}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-medium">
                            {(userName.charAt(0) ?? '?').toUpperCase()}
                          </div>
                          <span className="font-medium">{userName}</span>
                        </div>
                      </td>
                      <td className="table-cell">{log.activity_log_description}</td>
                      <td className="table-cell">
                        <span
                          className={
                            activityLogTypeColors[log.activity_log_type] ?? 'badge-neutral'
                          }
                        >
                          {log.activity_log_type_label}
                        </span>
                      </td>
                      <td className="table-cell text-neutral-500">
                        {formatDateTime(log.activity_log_created_at)}
                      </td>
                      <td className="table-cell">
                        <ActivityLogLocationCell log={log} />
                      </td>
                      <td className="table-cell">
                        {log.activity_log_ip_address ? (
                          <code className="text-xs bg-neutral-100 px-1.5 py-0.5 rounded">
                            {log.activity_log_ip_address}
                          </code>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && !error && pagination && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-100">
            <p className="text-sm text-neutral-500">
              {pagination.total > 0 ? (
                <>
                  Showing {pagination.from}-{pagination.to} of {pagination.total.toLocaleString()} entries
                </>
              ) : (
                'No entries'
              )}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage <= 1}
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm text-neutral-600">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage >= totalPages}
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
