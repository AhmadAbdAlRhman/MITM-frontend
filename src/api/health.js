import client from './client';

export async function fetchHealth() {
  const response = await client.get('/health');
  return { data: response.data, duration: response.duration };
}
