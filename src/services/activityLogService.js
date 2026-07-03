import { API_ENDPOINTS } from '../config/api';
import { normalizeActivityLogRow, parseActivityLogsResponse } from '../utils/activityLogDisplay';
import api, { downloadBlob } from './api';

function buildQuery(params) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  return searchParams.toString();
}

export async function fetchActivityLogs(filters) {
  const query = buildQuery(filters);
  const endpoint = query
    ? `${API_ENDPOINTS.admin.activityLogs}?${query}`
    : API_ENDPOINTS.admin.activityLogs;

  const { data: response } = await api.get(endpoint);
  const { data, pagination } = parseActivityLogsResponse(response);

  return {
    data: data.map((log) => normalizeActivityLogRow(log)),
    pagination,
  };
}

export async function exportActivityLogs(filters) {
  const { page: _page, per_page: _perPage, ...exportFilters } = filters;
  const query = buildQuery(exportFilters);
  const endpoint = query
    ? `${API_ENDPOINTS.admin.activityLogsExport}?${query}`
    : API_ENDPOINTS.admin.activityLogsExport;

  await downloadBlob(
    endpoint,
    `activity-logs-${new Date().toISOString().slice(0, 10)}.csv`,
  );
}
