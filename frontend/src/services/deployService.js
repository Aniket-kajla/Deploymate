import { apiCall } from './apiClient';

export async function fetchDeployments() {
  return apiCall('GET', '/deployments');
}

export async function fetchDeployment(id) {
  return apiCall('GET', `/deployments/${id}`);
}

export async function triggerDeploy(payload) {
  if (payload.sourceZip) {
    const form = new FormData();
    form.append('sourceZip', payload.sourceZip);
    const fields = [
      'appName',
      'projectType',
      'installCommand',
      'buildCommand',
      'startCommand',
      'outputDir',
    ];
    for (const key of fields) {
      const value = payload[key];
      if (value !== undefined && value !== null && value !== '') {
        form.append(key, value);
      }
    }
    if (payload.envVars && Object.keys(payload.envVars).length > 0) {
      form.append('envVars', JSON.stringify(payload.envVars));
    }
    return apiCall('POST', '/deployments', form);
  }
  return apiCall('POST', '/deployments', payload);
}

export async function fetchDeploymentStatus(id) {
  return apiCall('GET', `/deployments/${id}/status`);
}
