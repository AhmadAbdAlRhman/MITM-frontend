import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('../api/client', () => ({
  default: { get: vi.fn(() => new Promise(() => {})), request: vi.fn() },
  PROXY_MODE: 'direct',
}));

import App from '../App';

describe('routes', () => {
  it.each([
    ['/', 'Security Overview'],
    ['/api-testing', 'API Testing Lab'],
    ['/traffic', 'Traffic Monitor'],
    ['/mitm', 'MITM Analysis'],
    ['/data-leakage', 'Data Leakage Analysis'],
    ['/experiments', 'Experiment Results'],
    ['/methodology', 'Research Methodology'],
  ])('renders %s', (path, title) => {
    window.history.pushState({}, '', path);
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole('main')).not.toBeEmptyDOMElement();
  });
});
