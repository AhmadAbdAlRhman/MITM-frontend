import { describe, it, expect, vi, beforeEach } from 'vitest';

// Test the fetchHealth wrapper independently
vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}));

import client from '../api/client';
import { fetchHealth } from '../api/health';

describe('fetchHealth', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns data and duration on success', async () => {
    client.get.mockResolvedValueOnce({
      data: { success: true, project: 'DataLeak Impact Lab', status: 'running', database: 'connected' },
      duration: 42,
    });
    const result = await fetchHealth();
    expect(result.data.success).toBe(true);
    expect(result.duration).toBe(42);
  });

  it('propagates error on failure', async () => {
    client.get.mockRejectedValueOnce(new Error('Network Error'));
    await expect(fetchHealth()).rejects.toThrow('Network Error');
  });
});
