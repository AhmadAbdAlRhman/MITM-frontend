import { Activity, Database, Shield, Server, Eye, AlertTriangle, Wifi } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import MetricCard from '../../components/common/MetricCard';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import { formatTimestamp } from '../../utils/format';
import './Dashboard.css';

// Demo traffic chart data — clearly labeled
const demoTrafficData = [
  { time: '00:00', http: 12, https: 45 },
  { time: '04:00', http: 8,  https: 38 },
  { time: '08:00', http: 24, https: 82 },
  { time: '12:00', http: 31, https: 97 },
  { time: '16:00', http: 27, https: 88 },
  { time: '20:00', http: 18, https: 65 },
  { time: '23:59', http: 14, https: 51 },
];

const demoRecentActivity = [
  { id: 1, time: new Date(Date.now() - 120000).toISOString(), event: 'Health check passed',       type: 'success' },
  { id: 2, time: new Date(Date.now() - 300000).toISOString(), event: 'Proxy status queried',     type: 'info' },
  { id: 3, time: new Date(Date.now() - 600000).toISOString(), event: 'Lab session initialized',  type: 'info' },
];

export default function Dashboard({ healthStatus, loading, error }) {
  const dbStatus    = healthStatus?.database === 'connected' ? 'connected' : 'unknown';
  const backendUp   = healthStatus?.success === true;

  return (
    <div className="dashboard">
      <div className="page-header">
        <h2 className="page-title">Security Dashboard</h2>
        <p className="page-subtitle">Real-time overview of the DataLeak Impact Lab environment</p>
      </div>

      {/* System Status */}
      <section className="dashboard__section">
        <h3 className="section-title">System Status</h3>
        <div className="dashboard__metrics">
          <MetricCard
            icon={Server}
            label="Backend"
            value={loading ? '...' : backendUp ? 'Online' : 'Offline'}
            color={backendUp ? 'green' : 'red'}
            sub={error ? error : healthStatus?.project || ''}
          />
          <MetricCard
            icon={Database}
            label="Database"
            value={dbStatus === 'connected' ? 'Connected' : '—'}
            color={dbStatus === 'connected' ? 'green' : 'yellow'}
            sub="Backend-reported"
          />
          <MetricCard
            icon={Shield}
            label="Proxy"
            value="Pending"
            color="yellow"
            sub="Requires backend integration"
          />
          <MetricCard
            icon={Wifi}
            label="API Latency"
            value={healthStatus?._latency ?? '—'}
            color="accent"
            sub="ms (last check)"
          />
        </div>
      </section>

      {/* Backend health raw response */}
      {healthStatus && (
        <section className="dashboard__section">
          <Card
            title="Backend Health Response"
            badge={<StatusBadge status={backendUp ? 'online' : 'offline'} pulse={backendUp} />}
          >
            <pre className="dashboard__json">{JSON.stringify(healthStatus, null, 2)}</pre>
          </Card>
        </section>
      )}

      {error && (
        <section className="dashboard__section">
          <div className="dashboard__error-banner">
            <AlertTriangle size={16} />
            <span>Backend unreachable: {error}. Ensure the backend is running at the configured URL.</span>
          </div>
        </section>
      )}

      {/* Traffic Charts — Demo Data */}
      <section className="dashboard__section">
        <Card
          title="Traffic Overview"
          subtitle="HTTP vs HTTPS requests over 24 hours"
          badge={<span className="demo-badge">Demo Data</span>}
        >
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={demoTrafficData}>
              <defs>
                <linearGradient id="colorHttp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff4757" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff4757" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorHttps" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
              <XAxis dataKey="time" tick={{ fill: '#8899bb', fontSize: 11 }} />
              <YAxis tick={{ fill: '#8899bb', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#131c2e', border: '1px solid #1e2d45', borderRadius: 8, color: '#e8eaf6' }}
              />
              <Area type="monotone" dataKey="http"  stroke="#ff4757" fill="url(#colorHttp)"  name="HTTP" />
              <Area type="monotone" dataKey="https" stroke="#00d4ff" fill="url(#colorHttps)" name="HTTPS" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </section>

      {/* Lab Metrics — Demo */}
      <div className="dashboard__two-col">
        <Card
          title="Lab Metrics"
          badge={<span className="demo-badge">Demo Data</span>}
        >
          <div className="dashboard__metrics dashboard__metrics--2col">
            <MetricCard icon={Activity}      label="Total Requests"    value="—" color="accent" sub="Requires traffic endpoint" />
            <MetricCard icon={Eye}           label="Monitored"         value="—" color="purple" sub="Requires proxy endpoint" />
            <MetricCard icon={AlertTriangle} label="Sensitive Patterns" value="—" color="red"    sub="Requires analysis endpoint" />
            <MetricCard icon={Shield}        label="Experiments"       value="—" color="yellow" sub="Requires experiments endpoint" />
          </div>
        </Card>

        <Card title="Recent Activity">
          <div className="dashboard__activity">
            {demoRecentActivity.map(item => (
              <div key={item.id} className={`activity-item activity-item--${item.type}`}>
                <span className="activity-item__time">{formatTimestamp(item.time)}</span>
                <span className="activity-item__event">{item.event}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
