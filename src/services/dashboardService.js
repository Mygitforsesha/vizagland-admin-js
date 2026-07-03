import { API_ENDPOINTS } from '../config/api';
import api from './api';

export async function getDashboard() {
  const { data } = await api.get(API_ENDPOINTS.admin.dashboard);
  return data;
}
