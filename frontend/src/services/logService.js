import { apiCall } from './apiClient';

export async function fetchLogs(deploymentId) {
  return apiCall('GET', `/deployments/${deploymentId}/logs`);
}
