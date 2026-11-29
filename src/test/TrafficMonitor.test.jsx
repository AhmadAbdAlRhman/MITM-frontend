import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../api/client', () => ({ default: { get: vi.fn() } }));

import client from '../api/client';
import TrafficMonitor from '../pages/TrafficMonitor/TrafficMonitor';

const record = (over = {}) => ({
  requestId: 'req-1',
  timestamp: '2026-11-29T09:36:46.407Z',
  method: 'GET',
  path: '/api/demo/invoices',
  status: 200,
  durationMs: 29.91,
  sourceIp: '127.0.0.1',
  requestSizeBytes: 0,
  responseSizeBytes: 457,
  experimentId: null,
  source: 'backend',
  proxyMode: 'direct',
  aborted: false,
  ...over,
});

// Test-only shape: the page must render whatever fields the backend sends.
const STATS = { success: true, data: { totalRequests: 137, byMethod: { GET: 120, POST: 17 } } };

function serve({ rows = [record()], total = rows.length, stats = STATS } = {}) {
  client.get.mockImplementation(async (url, config) => {
    if (url === '/traffic/stats') return { data: stats };
    const { limit, offset } = config.params;
    return { data: { success: true, data: rows, pagination: { limit, offset, total } } };
  });
}

const trafficCalls = () => client.get.mock.calls.filter(([url]) => url === '/traffic');

describe('TrafficMonitor', () => {
  beforeEach(() => vi.resetAllMocks());

  it('shows a loading state before the first response', () => {
    client.get.mockReturnValue(new Promise(() => {}));
    render(<TrafficMonitor />);
    expect(screen.getByRole('status', { name: /loading traffic/i })).toBeInTheDocument();
  });

  it('shows real records with every required field and the total count', async () => {
    serve({ total: 8 });
    render(<TrafficMonitor />);

    expect(await screen.findByText('/api/demo/invoices')).toBeInTheDocument();
    const row = screen.getByText('/api/demo/invoices').closest('tr');
    for (const text of ['GET', '200', '29.91ms', '127.0.0.1', 'backend', 'direct', '457.0 B']) {
      expect(row).toHaveTextContent(text);
    }
    expect(screen.getByText('Requests (8)')).toBeInTheDocument();
    expect(screen.queryByText(/demo data/i)).not.toBeInTheDocument();
    expect(client.get).toHaveBeenCalledWith('/traffic', { params: { limit: 20, offset: 0 } });
  });

  it('shows the statistics returned by the backend', async () => {
    serve();
    render(<TrafficMonitor />);

    expect(await screen.findByText('137')).toBeInTheDocument();
    expect(screen.getByText('Total Requests')).toBeInTheDocument();
    expect(screen.getByText('GET: 120 · POST: 17')).toBeInTheDocument();
  });

  it('shows an empty state when the backend has no records', async () => {
    serve({ rows: [] });
    render(<TrafficMonitor />);

    expect(await screen.findByText('No traffic recorded yet')).toBeInTheDocument();
    expect(screen.getByText('Requests (0)')).toBeInTheDocument();
  });

  it('shows the API error and no rows when the request fails', async () => {
    client.get.mockRejectedValue(new Error('Network Error'));
    render(<TrafficMonitor />);

    expect(await screen.findByText('Could not load traffic')).toBeInTheDocument();
    expect(screen.getByText('Could not load statistics')).toBeInTheDocument();
    expect(screen.getAllByText('Network Error')).toHaveLength(2);
    expect(screen.queryByText('No traffic recorded yet')).not.toBeInTheDocument();
    expect(screen.queryByText(/\/api\/demo/)).not.toBeInTheDocument();
    expect(screen.getByText('Requests (—)')).toBeInTheDocument();
  });

  it('treats a response without a record list as an error', async () => {
    client.get.mockResolvedValue({ data: '<!doctype html>' });
    render(<TrafficMonitor />);

    expect(await screen.findByText('Could not load traffic')).toBeInTheDocument();
    expect(screen.getByText('Could not load statistics')).toBeInTheDocument();
  });

  it('refreshes automatically', async () => {
    serve();
    render(<TrafficMonitor refreshMs={30} />);
    await screen.findByText('/api/demo/invoices');

    serve({ rows: [record({ requestId: 'req-2', path: '/api/health' })] });
    expect(await screen.findByText('/api/health')).toBeInTheDocument();
  });

  it('keeps the last real records, flagged as stale, when a refresh fails', async () => {
    serve();
    render(<TrafficMonitor refreshMs={30} />);
    await screen.findByText('/api/demo/invoices');

    client.get.mockRejectedValue(new Error('Network Error'));
    expect(await screen.findByText('Refresh failed — showing the last received records')).toBeInTheDocument();
    expect(screen.getByText('/api/demo/invoices')).toBeInTheDocument();
  });

  it('pages through records with limit and offset', async () => {
    serve({ total: 45 });
    const user = userEvent.setup();
    render(<TrafficMonitor />);
    await screen.findByText('Page 1 of 3');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(trafficCalls().at(-1)[1]).toEqual({ params: { limit: 20, offset: 20 } });
  });

  it('returns to the last page when the record count shrinks', async () => {
    serve({ total: 45 });
    const user = userEvent.setup();
    render(<TrafficMonitor refreshMs={30} />);
    await screen.findByText('Page 1 of 3');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('Page 2 of 3');

    serve({ total: 5 });
    await waitFor(() => expect(screen.getByText('Page 1 of 1')).toBeInTheDocument());
  });

  it('filters the records on the current page by method', async () => {
    serve({ rows: [record(), record({ requestId: 'req-2', method: 'POST', path: '/api/login' })] });
    const user = userEvent.setup();
    render(<TrafficMonitor />);
    await screen.findByText('/api/login');

    await user.click(screen.getByRole('button', { name: 'POST' }));

    expect(screen.queryByText('/api/demo/invoices')).not.toBeInTheDocument();
    expect(screen.getByText('/api/login')).toBeInTheDocument();
  });
});
