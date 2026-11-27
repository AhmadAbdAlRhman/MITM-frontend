import client from '../client';

// INTEGRATION PLACEHOLDER — requires backend /api/analysis endpoint
export async function analyzePayload(payload) {
  const response = await client.post('/analysis/scan', { payload });
  return response.data;
}

export async function fetchAnalysisHistory(params = {}) {
  const response = await client.get('/analysis/history', { params });
  return response.data;
}
