import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('../api/client', () => ({
  default: { get: vi.fn((url) => (url === '/health' ? Promise.reject(globalThis.healthError) : new Promise(() => {}))) },
  PROXY_MODE: 'direct',
}));

import App from '../App';

const card = (name) => screen.getByRole('group', { name });
const httpError = (status, data) =>
  Object.assign(new Error(`Request failed with status code ${status}`), { response: { status, data } });

describe('health failures', () => {
  beforeEach(() => window.history.pushState({}, '', '/'));

  it('reports a disconnected database while the backend is still up', async () => {
    globalThis.healthError = httpError(500, { success: false, database: 'disconnected' });
    render(<App />);
    expect(await screen.findByText('Disconnected')).toBeInTheDocument();
    expect(card('Backend Status')).toHaveTextContent('Online');
    expect(card('Backend Status')).toHaveTextContent('Health check reports a failure');
    expect(screen.getByText('Backend Connected')).toBeInTheDocument();
  });

  it('stays Offline for an error that is not a health report', async () => {
    globalThis.healthError = httpError(502, '<html>Bad Gateway</html>');
    render(<App />);
    expect(await screen.findByText('Backend Offline')).toBeInTheDocument();
    expect(card('Database Status')).toHaveTextContent('Unknown');
  });
});
