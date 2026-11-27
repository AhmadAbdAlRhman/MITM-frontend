import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import TopBar from '../components/layout/TopBar';
import './MainLayout.css';

export default function MainLayout({ healthStatus, onRefreshHealth }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`layout ${collapsed ? 'layout--collapsed' : ''}`}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div className="layout__main">
        <TopBar healthStatus={healthStatus} onRefresh={onRefreshHealth} />
        <main className="layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
