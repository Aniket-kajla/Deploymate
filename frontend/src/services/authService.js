import { apiCall } from './apiClient';

export async function login(payload) {
  return apiCall('POST', '/auth/login', payload);
}

export async function signup(payload) {
  return apiCall('POST', '/auth/signup', payload);
}
