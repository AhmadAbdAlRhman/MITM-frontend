import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../api/client', () => ({ default: { get: vi.fn() } }));
vi.mock('../data/experimentEvidence.json', () => ({ default: [] }));

import client from '../api/client';
import evidence from '../data/experimentEvidence.json';
import Dashboard from '../pages/Dashboard/Dashboard';

const row = { requestId: 'r1', timestamp: '2026-11-29T09:36:46Z', method: 'GET', path: '/api/demo/invoices', status: 200 };

const serveTraffic = (rows = [row], total = 137) =>
  client.get.mockResolvedValue({ data: { success: true, data: rows, pagination: { limit: 5, offset: 0, total } } });

const renderDashboard = (props = {}) =>
  render(
    <MemoryRouter>
      <Dashboard healthStatus={null} loading={false} error={null} {...props} />
    </MemoryRouter>
  );

const card = (title) => within(screen.getByRole('group', { name: title }));

describe('Dashboard', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    evidence.length = 0;
    serveTraffic();
  });
  afterEach(() => vi.useRealTimers());

  it.each([
    [{ loading: true }, 'Unknown', 'Unknown'],
    [{ healthStatus: { success: true, database: 'connected' } }, 'Online', 'Connected'],
    [{ healthStatus: { success: true, database: 'disconnected' } }, 'Online', 'Disconnected'],
    [{ healthStatus: { success: true } }, 'Online', 'Unknown'],
    [{ error: 'Network Error' }, 'Offline', 'Unknown'],
  ])('maps health %j to backend %s and database %s', async (props, backend, database) => {
    renderDashboard(props);
    expect(card('Backend Status').getByText(backend)).toBeInTheDocument();
    expect(card('Database Status').getByText(database)).toBeInTheDocument();
    await screen.findByText('137');
  });

  it('keeps proxy and TLS Unknown, having no source for them', async () => {
    renderDashboard({ healthStatus: { success: true, database: 'connected' } });
    expect(card('Kali Proxy Status').getByText('Unknown')).toBeInTheDocument();
    expect(card('TLS Status').getByText('Unknown')).toBeInTheDocument();
    await screen.findByText('137');
  });

  it('shows the real request total and recent requests', async () => {
    renderDashboard();
    expect(await card('Total Requests').findByText('137')).toBeInTheDocument();
    expect(screen.getByText('/api/demo/invoices')).toBeInTheDocument();
    expect(client.get).toHaveBeenCalledWith('/traffic', { params: { limit: 5, offset: 0, source: 'backend' } });
    expect(card('Total Requests').getByText('Backend records currently retained')).toBeInTheDocument();
    expect(screen.getByText(/includes this dashboard's own health checks/)).toBeInTheDocument();
    expect(client.get.mock.calls.every(([url]) => url === '/traffic')).toBe(true);
    expect(screen.queryByText(/demo data/i)).not.toBeInTheDocument();
  });

  it('shows Unknown and the error when traffic fails', async () => {
    client.get.mockRejectedValue(new Error('Network Error'));
    renderDashboard();
    expect(await screen.findByText('Network Error')).toBeInTheDocument();
    expect(card('Total Requests').getByText('Unknown')).toBeInTheDocument();
    expect(screen.queryByText('/api/demo/invoices')).not.toBeInTheDocument();
  });

  it('never presents an old total as current after the backend goes away', async () => {
    vi.useFakeTimers();
    renderDashboard();
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(card('Total Requests').getByText('137')).toBeInTheDocument();

    client.get.mockRejectedValue(new Error('Network Error'));
    await act(() => vi.advanceTimersByTimeAsync(5000));

    expect(card('Total Requests').getByText('Unknown')).toBeInTheDocument();
    expect(screen.getByText('Last received before the connection failed')).toBeInTheDocument();
    expect(screen.getByText('/api/demo/invoices')).toBeInTheDocument();
  });

  it('shows an empty activity state', async () => {
    serveTraffic([], 0);
    renderDashboard();
    expect(await screen.findByText('No traffic recorded yet')).toBeInTheDocument();
  });

  it('shows Not recorded when there is no experiment evidence', async () => {
    renderDashboard();
    expect(card('Latest Experiment').getByText('Not recorded')).toBeInTheDocument();
    await screen.findByText('137');
  });

  it('shows the latest manually recorded experiment', async () => {
    evidence.push({ experimentId: 'B', actualResult: 'Handshake rejected', completedAt: '2026-11-28T10:00:00Z', evidence: 'b.txt' });
    renderDashboard();
    const latest = card('Latest Experiment');
    expect(latest.getByText('Untrusted Certificate')).toBeInTheDocument();
    expect(latest.getByText(/Handshake rejected/)).toBeInTheDocument();
    expect(latest.getByText(/Nov 28/)).toBeInTheDocument();
    expect(latest.getByText(/Manually recorded/)).toBeInTheDocument();
    await screen.findByText('137');
  });

  it('draws the lab path and links to every page', async () => {
    renderDashboard();
    for (const text of ['192.168.56.20', '192.168.56.10', '192.168.56.30:8080', 'HTTPS', 'HTTP', 'TLS terminates here']) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'));
    for (const to of ['/traffic', '/api-testing', '/mitm', '/experiments', '/data-leakage', '/methodology']) {
      expect(hrefs).toContain(to);
    }
    await screen.findByText('137');
  });
});
