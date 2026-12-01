import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import TopBar from '../components/layout/TopBar';
import './MainLayout.css';

export default function MainLayout({ healthStatus, loading, error, onRefreshHealth }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className={`layout ${collapsed ? 'layout--collapsed' : ''}`}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        mobileOpen={mobileOpen}
        onNavigate={() => setMobileOpen(false)}
      />
      {mobileOpen && (
        <button className="layout__backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
      )}
      <div className="layout__main">
        <TopBar
          healthStatus={healthStatus}
          loading={loading}
          error={error}
          onRefresh={onRefreshHealth}
          onOpenNav={() => { setCollapsed(false); setMobileOpen(true); }}
        />
        <main className="layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
