import client from '../client';

// INTEGRATION PLACEHOLDER — requires backend /api/experiments endpoint
export async function fetchExperiments(params = {}) {
  const response = await client.get('/experiments', { params });
  return response.data;
}

export async function fetchExperimentById(id) {
  const response = await client.get(`/experiments/${id}`);
  return response.data;
}
