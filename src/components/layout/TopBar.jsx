import { useLocation } from 'react-router-dom';
import { RefreshCw, Wifi, WifiOff, Menu } from 'lucide-react';
import { PROXY_MODE } from '../../api/client';
import './TopBar.css';

const pageTitles = {
  '/':             'Security Overview',
  '/api-testing':  'API Testing Lab',
  '/traffic':      'Traffic Monitor',
  '/mitm':         'MITM Analysis',
  '/data-leakage': 'Data Leakage Analysis',
  '/experiments':  'Experiment Results',
  '/methodology':  'Research Methodology',
};

function connection({ healthStatus, loading, error }) {
  if (loading) return { state: 'unknown', label: 'Checking…' };
  if (healthStatus?.success === true || healthStatus?.database) return { state: 'online', label: 'Backend Connected' };
  if (error) return { state: 'offline', label: 'Backend Offline' };
  return { state: 'unknown', label: 'Backend Unknown' };
}

export default function TopBar({ healthStatus, loading, error, onRefresh, onOpenNav }) {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || 'DataLeak Impact Lab';
  const { state, label } = connection({ healthStatus, loading, error });

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button className="topbar__menu" onClick={onOpenNav} aria-label="Open navigation">
          <Menu size={18} />
        </button>
        <h1 className="topbar__title">{title}</h1>
      </div>
      <div className="topbar__right">
        <span className={`topbar__conn topbar__conn--${state}`}>
          {state === 'online' ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{label}</span>
        </span>
        <span className="topbar__proxy-mode">
          API mode: <strong>{PROXY_MODE}</strong>
        </span>
        <button
          className="topbar__refresh"
          onClick={onRefresh}
          aria-label="Refresh health status"
          title="Refresh"
        >
          <RefreshCw size={14} />
        </button>
      </div>
    </header>
  );
}
