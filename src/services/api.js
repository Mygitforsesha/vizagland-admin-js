import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { getStoredToken } from './authService';

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      throw new ApiError(
        error.response.data?.message ?? 'Request failed',
        error.response.status,
        error.response.data?.errors,
      );
    }

    throw new ApiError(error.message ?? 'Network error', 0);
  },
);

export function parseContentDispositionFilename(contentDisposition) {
  if (!contentDisposition) {
    return null;
  }

  const match = contentDisposition.match(/filename="?([^"]+)"?/i);
  return match?.[1] ?? null;
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadBlob(endpoint, defaultFilename) {
  const response = await api.get(endpoint, { responseType: 'blob' });
  const contentType = response.headers['content-type'];

  if (contentType?.includes('application/json')) {
    const text = await response.data.text();
    const payload = JSON.parse(text);

    throw new ApiError(
      payload?.message ?? 'Download failed',
      response.status,
      payload?.errors,
    );
  }

  const filename =
    parseContentDispositionFilename(response.headers['content-disposition']) ??
    defaultFilename;

  triggerBlobDownload(response.data, filename);
}

export default api;
