import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../data/experimentEvidence.json', () => ({ default: [] }));

import evidence from '../data/experimentEvidence.json';
import DataLeakage from '../pages/DataLeakage/DataLeakage';

const comparisonRows = () =>
  within(screen.getByRole('table', { name: 'Exposure comparison' })).getAllByRole('row').slice(1);

describe('DataLeakage', () => {
  beforeEach(() => { evidence.length = 0; });

  // Characterization: the existing analyzer must keep working.
  it('analyzes pasted text and hides values until asked', async () => {
    const user = userEvent.setup();
    render(<DataLeakage />);
    await user.click(screen.getByRole('button', { name: 'Analyze' }));

    expect(screen.getByText(/Findings \(\d+\)/)).toBeInTheDocument();
    expect(screen.queryByText('john.doe@example.com')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show values' }));
    expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
  });

  it('compares the three observation points, all unobserved without evidence', () => {
    render(<DataLeakage />);
    for (const name of ['Segment', 'Encrypted', 'Expected visibility', 'Observed']) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument();
    }
    expect(comparisonRows()).toHaveLength(3);
    for (const row of comparisonRows()) expect(row).toHaveTextContent('Not recorded');
  });

  it('shows an observation only on its own segment', () => {
    evidence.push({
      experimentId: 'C', actualResult: 'ok', completedAt: '2026-11-28T10:00:00Z', evidence: 'c.pcap',
      observations: [{ segment: 'proxy-backend', note: 'Invoice fields readable' }],
    });
    render(<DataLeakage />);
    const [first, second, third] = comparisonRows();
    expect(third).toHaveTextContent('Invoice fields readable');
    expect(third).toHaveTextContent('Experiment C');
    expect(first).toHaveTextContent('Not recorded');
    expect(second).toHaveTextContent('Not recorded');
  });

  it('says the analyzer does not capture traffic', () => {
    render(<DataLeakage />);
    expect(screen.getByText(/it does not capture network traffic/)).toBeInTheDocument();
  });
});
