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

function appendFormValue(formData, key, value) {
  if (typeof value === 'boolean') {
    formData.append(key, value ? '1' : '0');
    return;
  }

  formData.append(key, String(value));
}

function buildAdvertisementFormData(values, image, isUpdate) {
  const formData = new FormData();

  appendFormValue(formData, 'advertisement_title', values.advertisement_title.trim());
  appendFormValue(formData, 'advertisement_description', values.advertisement_description.trim());
  appendFormValue(formData, 'advertisement_type', values.advertisement_type);
  appendFormValue(formData, 'advertisement_redirect_url', values.advertisement_redirect_url.trim());
  appendFormValue(formData, 'advertisement_display_order', values.advertisement_display_order);
  appendFormValue(formData, 'advertisement_is_active', values.advertisement_is_active);

  if (values.advertisement_start_date) {
    formData.append('advertisement_start_date', values.advertisement_start_date);
  }

  if (values.advertisement_end_date) {
    formData.append('advertisement_end_date', values.advertisement_end_date);
  }

  if (image) {
    formData.append('advertisement_image', image);
  } else if (!isUpdate) {
    throw new Error('Advertisement image is required.');
  }

  return formData;
}

export async function fetchAdminAdvertisements(params) {
  const query = buildQuery(params);
  const endpoint = query
    ? `${API_ENDPOINTS.admin.advertisements}?${query}`
    : API_ENDPOINTS.admin.advertisements;

  const { data } = await api.get(endpoint);
  return data;
}

export async function fetchAdminAdvertisementById(advertisementId) {
  const { data } = await api.get(API_ENDPOINTS.admin.advertisement(advertisementId));
  return data;
}

export async function createAdminAdvertisement(values, image) {
  const formData = buildAdvertisementFormData(values, image, false);
  const { data } = await api.post(API_ENDPOINTS.admin.advertisements, formData);
  return data;
}

export async function updateAdminAdvertisement(advertisementId, values, image) {
  const formData = buildAdvertisementFormData(values, image, true);
  formData.append('_method', 'PUT');

  const { data } = await api.post(API_ENDPOINTS.admin.advertisement(advertisementId), formData);
  return data;
}

export async function deleteAdminAdvertisement(advertisementId) {
  const { data } = await api.delete(API_ENDPOINTS.admin.advertisement(advertisementId));
  return data;
}

export async function updateAdminAdvertisementStatus(advertisement, advertisementIsActive) {
  const formData = new FormData();
  appendFormValue(formData, 'advertisement_is_active', advertisementIsActive);
  formData.append('_method', 'PUT');

  const { data } = await api.post(
    API_ENDPOINTS.admin.advertisement(advertisement.advertisement_id),
    formData,
  );
  return data;
}
