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

export async function getNotifications(params) {
  const query = buildQuery(params);
  const endpoint = query
    ? `${API_ENDPOINTS.notifications.root}?${query}`
    : API_ENDPOINTS.notifications.root;

  const { data } = await api.get(endpoint);
  return data;
}

export async function markNotificationAsRead(notificationId) {
  const { data } = await api.patch(API_ENDPOINTS.notifications.read(notificationId));
  return data;
}

export async function markAllNotificationsAsRead() {
  const { data } = await api.patch(API_ENDPOINTS.notifications.readAll);
  return data;
}

export async function deleteNotification(notificationId) {
  const { data } = await api.delete(API_ENDPOINTS.notifications.delete(notificationId));
  return data;
}
