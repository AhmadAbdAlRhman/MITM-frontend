import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

const renderLayout = (props = {}) =>
  render(
    <MemoryRouter>
      <MainLayout healthStatus={null} loading={false} error={null} onRefreshHealth={() => {}} {...props} />
    </MemoryRouter>
  );

describe('MainLayout', () => {
  it('shows Checking while health is loading', () => {
    renderLayout({ loading: true });
    expect(screen.getByText('Checking…')).toBeInTheDocument();
    expect(screen.queryByText('Backend Offline')).not.toBeInTheDocument();
  });

  it('shows Backend Offline only after an error', () => {
    renderLayout({ error: 'Network Error' });
    expect(screen.getByText('Backend Offline')).toBeInTheDocument();
  });

  it('shows Backend Connected on a successful health check', () => {
    renderLayout({ healthStatus: { success: true } });
    expect(screen.getByText('Backend Connected')).toBeInTheDocument();
  });

  it('shows Backend Unknown without a result or an error', () => {
    renderLayout();
    expect(screen.getByText('Backend Unknown')).toBeInTheDocument();
  });

  it('opens the mobile navigation and closes it after choosing a page', async () => {
    const user = userEvent.setup();
    const { container } = renderLayout();
    const sidebar = container.querySelector('aside');

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(sidebar).toHaveClass('sidebar--mobile-open');

    await user.click(screen.getByRole('link', { name: 'Experiments' }));
    expect(sidebar).not.toHaveClass('sidebar--mobile-open');
  });

  it('shows the research focus', () => {
    renderLayout();
    expect(screen.getByText(/TLS-Terminating Reverse Proxy/)).toBeInTheDocument();
  });
});
