import client from '../client';

// A 200 that is not the expected JSON (wrong base URL, proxy error page) must
// surface as an error, never as an empty traffic log.
export async function fetchTraffic(params = {}) {
  const { data: body } = await client.get('/traffic', { params });
  if (body?.success !== true || !Array.isArray(body.data)) {
    throw new Error(body?.message || 'Unexpected response from /traffic');
  }
  return body;
}

export async function fetchTrafficStats() {
  const { data: body } = await client.get('/traffic/stats');
  if (body?.success !== true) {
    throw new Error(body?.message || 'Unexpected response from /traffic/stats');
  }
  const { success: _success, data, ...rest } = body;
  return data ?? rest;
}
