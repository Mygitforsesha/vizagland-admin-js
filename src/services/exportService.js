import { API_ENDPOINTS } from '../config/api';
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

export async function listExports(params) {
  const query = buildQuery(params);
  const endpoint = query ? `${API_ENDPOINTS.admin.exports}?${query}` : API_ENDPOINTS.admin.exports;

  const { data } = await api.get(endpoint);
  return data;
}

export async function createExport(payload) {
  const { data } = await api.post(API_ENDPOINTS.admin.exports, payload);
  return data;
}

export async function downloadExport(exportJobId) {
  await downloadBlob(
    API_ENDPOINTS.admin.exportDownload(exportJobId),
    `export-${exportJobId}`,
  );
}
