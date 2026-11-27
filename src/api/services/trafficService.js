import client from '../client';

// INTEGRATION PLACEHOLDER — requires backend /api/traffic endpoint
export async function fetchTraffic(params = {}) {
  const response = await client.get('/traffic', { params });
  return response.data;
}

export async function fetchTrafficStats() {
  const response = await client.get('/traffic/stats');
  return response.data;
}
