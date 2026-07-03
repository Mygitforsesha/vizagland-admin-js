import { API_ENDPOINTS } from '../config/api';
import api from './api';

function buildQuery(params) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  return searchParams.toString();
}

export async function getReportsDashboard(params) {
  const query = buildQuery({ period: params.period });
  const endpoint = query
    ? `${API_ENDPOINTS.admin.reportsDashboard}?${query}`
    : API_ENDPOINTS.admin.reportsDashboard;

  const { data } = await api.get(endpoint);
  return data;
}
