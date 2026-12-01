import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../data/experimentEvidence.json', () => ({ default: [] }));
vi.mock('../utils/exportData', () => ({ exportJSON: vi.fn(), exportCSV: vi.fn() }));

import evidence from '../data/experimentEvidence.json';
import { exportJSON } from '../utils/exportData';
import Experiments from '../pages/Experiments/Experiments';

const card = (name) => within(screen.getByRole('group', { name: new RegExp(name) }));

describe('Experiments', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    evidence.length = 0;
  });

  it('shows three experiments with expected and actual results apart', () => {
    render(<Experiments />);
    expect(screen.getAllByRole('group')).toHaveLength(3);
    for (const group of screen.getAllByRole('group')) {
      expect(within(group).getByText('Expected Result')).toBeInTheDocument();
      expect(within(group).getByText('Actual Result')).toBeInTheDocument();
    }
    expect(card('Direct TLS Baseline').getByText('Planned')).toBeInTheDocument();
    expect(card('Untrusted Certificate').getAllByText('Not recorded').length).toBeGreaterThan(0);
    expect(card('Trusted Laboratory CA').getAllByText('Not recorded').length).toBeGreaterThan(0);
    expect(screen.queryByText(/demo data|transparent/i)).not.toBeInTheDocument();
  });

  it('shows recorded evidence as manually recorded', () => {
    evidence.push({
      experimentId: 'C', actualResult: 'Handshake succeeded', outcome: 'as-expected',
      completedAt: '2026-11-28T10:00:00Z', evidence: 'curl -v output in c.txt',
    });
    render(<Experiments />);
    const c = card('Trusted Laboratory CA');
    for (const text of [/Handshake succeeded/, /curl -v output in c.txt/, /Manually recorded/, 'As expected']) {
      expect(c.getByText(text)).toBeInTheDocument();
    }
  });

  it('exports exactly the three experiments', async () => {
    render(<Experiments />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Export JSON' }));
    const [rows] = exportJSON.mock.calls[0];
    expect(rows.map(r => r.status)).toEqual(['Planned', 'Not recorded', 'Not recorded']);
    expect(Object.keys(rows[0])).toEqual(['id', 'name', 'status', 'expected', 'actual', 'completedAt', 'evidence']);
  });
});
