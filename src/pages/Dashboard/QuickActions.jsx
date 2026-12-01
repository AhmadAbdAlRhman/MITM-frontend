import { Link } from 'react-router-dom';
import { Activity, FlaskConical, Shield, BarChart2, Database, BookOpen } from 'lucide-react';
import Card from '../../components/common/Card';

const ACTIONS = [
  { to: '/traffic',      icon: Activity,     label: 'Open Traffic Monitor' },
  { to: '/api-testing',  icon: FlaskConical, label: 'Run API Test' },
  { to: '/mitm',         icon: Shield,       label: 'View MITM Analysis' },
  { to: '/experiments',  icon: BarChart2,    label: 'View Experiments' },
  { to: '/data-leakage', icon: Database,     label: 'View Data Leakage' },
  { to: '/methodology',  icon: BookOpen,     label: 'Open Methodology' },
];

export default function QuickActions() {
  return (
    <Card title="Quick Actions">
      <nav className="quick-actions" aria-label="Quick actions">
        {ACTIONS.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="quick-actions__item">
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>
    </Card>
  );
}
