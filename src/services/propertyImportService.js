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

export async function fetchPropertyImports(params) {
  const query = buildQuery(params);
  const endpoint = query
    ? `${API_ENDPOINTS.admin.propertyImports}?${query}`
    : API_ENDPOINTS.admin.propertyImports;

  const { data } = await api.get(endpoint);
  return data;
}

export async function fetchPropertyImportById(propertyImportJobId) {
  const { data } = await api.get(API_ENDPOINTS.admin.propertyImport(propertyImportJobId));
  return data;
}

export async function uploadPropertyImport(file) {
  const formData = new FormData();
  formData.append('property_import_file', file);

  const { data } = await api.post(API_ENDPOINTS.admin.propertyImports, formData);
  return data;
}

export async function downloadPropertyImportTemplate() {
  await downloadBlob(API_ENDPOINTS.admin.propertyImportTemplate, 'property-import-template.xlsx');
}
