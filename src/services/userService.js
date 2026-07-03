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

export async function fetchAdminUsers(params) {
  const query = buildQuery(params);
  const endpoint = query
    ? `${API_ENDPOINTS.admin.users}?${query}`
    : API_ENDPOINTS.admin.users;

  const { data } = await api.get(endpoint);
  return data;
}

export async function fetchAdminUserById(userId) {
  const { data } = await api.get(API_ENDPOINTS.admin.user(userId));
  return data;
}

export async function createAdminUser(payload) {
  const { data } = await api.post(API_ENDPOINTS.admin.users, payload);
  return data;
}

export async function updateAdminUser(userId, payload) {
  const { data } = await api.put(API_ENDPOINTS.admin.user(userId), payload);
  return data;
}

export async function updateAdminUserStatus(userId, userIsActive) {
  const { data } = await api.patch(API_ENDPOINTS.admin.userStatus(userId), {
    user_is_active: userIsActive,
  });
  return data;
}

export async function resetAdminUserPassword(userId, payload) {
  const { data } = await api.patch(API_ENDPOINTS.admin.userPassword(userId), payload);
  return data;
}
