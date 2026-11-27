import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from '../components/common/StatusBadge';

describe('StatusBadge', () => {
  it('renders online status', () => {
    render(<StatusBadge status="online" />);
    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('renders custom label', () => {
    render(<StatusBadge status="online" label="Connected" />);
    expect(screen.getByText('Connected')).toBeInTheDocument();
  });

  it('renders unknown status fallback', () => {
    render(<StatusBadge status="nonexistent" />);
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });
});
