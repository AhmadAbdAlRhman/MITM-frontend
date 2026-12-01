import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FlaskConical, Activity, Shield,
  Database, BarChart2, BookOpen, ChevronLeft, ChevronRight
} from 'lucide-react';
import './Sidebar.css';

const navItems = [
  { to: '/',             icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/api-testing',  icon: FlaskConical,    label: 'API Testing Lab' },
  { to: '/traffic',      icon: Activity,        label: 'Traffic Monitor' },
  { to: '/mitm',         icon: Shield,          label: 'MITM Analysis' },
  { to: '/data-leakage', icon: Database,        label: 'Data Leakage' },
  { to: '/experiments',  icon: BarChart2,       label: 'Experiments' },
  { to: '/methodology',  icon: BookOpen,        label: 'Methodology' },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onNavigate }) {
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${mobileOpen ? 'sidebar--mobile-open' : ''}`}>
      <div className="sidebar__logo">
        <Shield size={22} className="sidebar__logo-icon" />
        {!collapsed && (
          <div className="sidebar__logo-text">
            <span className="sidebar__logo-title">DataLeak</span>
            <span className="sidebar__logo-sub">Impact Lab</span>
          </div>
        )}
        <button
          className="sidebar__toggle"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="sidebar__nav" aria-label="Main navigation">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            title={label}
            aria-label={label}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <Icon size={18} className="sidebar__link-icon" />
            {!collapsed && <span className="sidebar__link-label">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="sidebar__footer">
          <span className="sidebar__footer-text">Data exposure in a TLS-Terminating Reverse Proxy</span>
          <span className="sidebar__footer-version">v1.0.0</span>
        </div>
      )}
    </aside>
  );
}
