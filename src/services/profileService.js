import { API_ENDPOINTS } from '../config/api';
import api from './api';

export async function getProfile() {
  const { data } = await api.get(API_ENDPOINTS.profile.root);
  return data;
}

export async function updateProfile(payload) {
  const { data } = await api.put(API_ENDPOINTS.profile.root, payload);
  return data;
}

export async function changeProfilePassword(payload) {
  const { data } = await api.patch(API_ENDPOINTS.profile.password, payload);
  return data;
}
