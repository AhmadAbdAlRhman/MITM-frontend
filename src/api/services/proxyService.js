import client from '../client';

// INTEGRATION PLACEHOLDER — requires backend /api/proxy endpoint
export async function fetchProxyStatus() {
  const response = await client.get('/proxy/status');
  return response.data;
}

export async function fetchMonitoredRequests(params = {}) {
  const response = await client.get('/proxy/requests', { params });
  return response.data;
}

export async function fetchRequestDetail(id) {
  const response = await client.get(`/proxy/requests/${id}`);
  return response.data;
}
