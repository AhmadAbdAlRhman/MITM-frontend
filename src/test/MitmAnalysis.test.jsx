import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MitmAnalysis from '../pages/MitmAnalysis/MitmAnalysis';
import { THESIS_TITLE, OBSERVATION_POINTS } from '../config/lab';

describe('MitmAnalysis', () => {
  it('explains the TLS termination path and its three observation points', () => {
    render(<MitmAnalysis />);
    expect(screen.getByText(THESIS_TITLE)).toBeInTheDocument();
    for (const point of OBSERVATION_POINTS) {
      expect(screen.getByText(point.label)).toBeInTheDocument();
    }
    expect(screen.getByText('Authorized Research Environment Only.')).toBeInTheDocument();
  });

  it('claims nothing that was not carried out', () => {
    const { container } = render(<MitmAnalysis />);
    expect(container.textContent).not.toMatch(/transparent|ssl strip|mitmproxy|burp|pending configuration/i);
  });
});
