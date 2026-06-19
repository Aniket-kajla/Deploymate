import { http } from './http';
import { shouldUseMock, mockRequest } from './mockApi';

/**
 * Single entry for HTTP vs mock. Keeps services backend-ready.
 */
export async function apiCall(method, path, data) {
  if (shouldUseMock()) {
    return mockRequest(method, path, data);
  }
  const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
  const response = await http.request({
    method,
    url: path,
    data: method !== 'GET' && method !== 'HEAD' ? data : undefined,
    params: method === 'GET' ? data : undefined,
    headers: isFormData ? {} : undefined,
  });
  return response.data;
}
