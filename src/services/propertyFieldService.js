import { API_ENDPOINTS } from '../config/api';
import api from './api';

export async function getFields() {
  const { data } = await api.get(API_ENDPOINTS.admin.propertyFields);
  return data;
}

export async function createField(payload) {
  const { data } = await api.post(API_ENDPOINTS.admin.propertyFields, payload);
  return data;
}

export async function updateField(id, payload) {
  const { data } = await api.put(API_ENDPOINTS.admin.propertyField(id), payload);
  return data;
}

export async function deactivateField(id) {
  const { data } = await api.delete(API_ENDPOINTS.admin.propertyField(id));
  return data;
}

export async function getPublicFormConfig() {
  const { data } = await api.get(API_ENDPOINTS.public.propertyFormConfig);
  return data;
}
