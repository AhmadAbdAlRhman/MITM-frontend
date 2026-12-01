import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../api/client', () => ({ default: { request: vi.fn() } }));

import client from '../api/client';
import ApiTesting from '../pages/ApiTesting/ApiTesting';

describe('ApiTesting presets', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    client.request.mockResolvedValue({ status: 200, statusText: 'OK', headers: {}, data: {} });
  });

  it.each([
    ['Traffic Records', '/traffic?limit=20&offset=0'],
    ['Traffic Statistics', '/traffic/stats'],
  ])('sends the %s endpoint', async (label, url) => {
    const user = userEvent.setup();
    render(<ApiTesting />);
    await user.click(screen.getByRole('button', { name: new RegExp(label) }));
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(client.request).toHaveBeenCalledWith(expect.objectContaining({ method: 'GET', url }));
  });
});
