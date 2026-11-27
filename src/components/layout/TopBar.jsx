import { useLocation } from 'react-router-dom';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { PROXY_MODE } from '../../api/client';
import './TopBar.css';

const pageTitles = {
  '/':             'Security Dashboard',
  '/api-testing':  'API Testing Lab',
  '/traffic':      'Traffic Monitor',
  '/mitm':         'MITM Analysis',
  '/data-leakage': 'Data Leakage Analysis',
  '/experiments':  'Experiment Results',
  '/methodology':  'Research Methodology',
};

export default function TopBar({ healthStatus, onRefresh }) {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || 'DataLeak Impact Lab';
  const isOnline = healthStatus?.success === true;

  return (
    <header className="topbar">
      <div className="topbar__left">
        <h1 className="topbar__title">{title}</h1>
      </div>
      <div className="topbar__right">
        <span className={`topbar__conn ${isOnline ? 'topbar__conn--online' : 'topbar__conn--offline'}`}>
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isOnline ? 'Backend Connected' : 'Backend Offline'}</span>
        </span>
        <span className="topbar__proxy-mode">
          Mode: <strong>{PROXY_MODE}</strong>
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
