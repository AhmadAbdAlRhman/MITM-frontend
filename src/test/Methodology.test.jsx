import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Methodology from '../pages/Methodology/Methodology';
import { THESIS_TITLE } from '../config/lab';

describe('Methodology', () => {
  it('is organised around the research focus', () => {
    render(<Methodology />);
    expect(screen.getByText(THESIS_TITLE)).toBeInTheDocument();
    for (const name of ['Research Objectives', 'Laboratory Architecture', 'Experiments', 'Evaluation Metrics', 'Limitations', 'Defensive Measures', 'Future Work']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
  });

  it('describes B and C as server certificate validation', () => {
    const { container } = render(<Methodology />);
    expect(container.textContent).toContain('validation of the server certificate by the client');
    expect(container.textContent).not.toMatch(/client certificate/i);
  });

  it('mentions unexecuted techniques only under Future Work', () => {
    const { container } = render(<Methodology />);
    const future = screen.getByRole('region', { name: 'Future Work' });
    const rest = container.cloneNode(true);
    rest.querySelector('section[aria-label="Future Work"]').remove();

    for (const term of ['Transparent Proxy', 'SSL Stripping', 'mitmproxy', 'Burp']) {
      expect(future.textContent).toContain(term);
      expect(rest.textContent.toLowerCase()).not.toContain(term.toLowerCase());
    }
  });
});
