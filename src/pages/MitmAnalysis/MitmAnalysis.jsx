import { Shield, ShieldOff, Server, Eye, Lock, Unlock } from 'lucide-react';
import Card from '../../components/common/Card';
import MetricCard from '../../components/common/MetricCard';
import StatusBadge from '../../components/common/StatusBadge';
import './MitmAnalysis.css';

const PROXY_MODES = [
  {
    id: 'reverse',
    title: 'Reverse Proxy Mode',
    icon: Server,
    description: 'Requests are forwarded through a Kali Linux reverse proxy. The client communicates with the proxy, which relays to the target backend.',
    status: 'Pending configuration',
    color: 'yellow',
  },
  {
    id: 'transparent',
    title: 'Transparent Proxy Mode',
    icon: Eye,
    description: 'Network-level interception via iptables/nftables rules on the lab gateway. The client is unaware of the proxy presence.',
    status: 'Pending configuration',
    color: 'yellow',
  },
];

const TLS_COMPARISON = [
  { aspect: 'Data in Transit',  http: 'Plaintext — fully visible to proxy', https: 'Encrypted — requires MITM cert' },
  { aspect: 'Authentication',   http: 'No server verification',              https: 'Server certificate validates identity' },
  { aspect: 'Headers',          http: 'Visible and modifiable',              https: 'Encrypted (TLS 1.2/1.3)' },
  { aspect: 'Body',             http: 'Fully readable',                      https: 'Encrypted, decryptable with CA cert' },
  { aspect: 'Lab Interception', http: 'Trivial — no additional setup',       https: 'Requires lab CA installed in client' },
];

export default function MitmAnalysis() {
  return (
    <div className="mitm-analysis">
      <div className="page-header">
        <h2 className="page-title">MITM Analysis</h2>
        <p className="page-subtitle">Authorized laboratory proxy status and traffic interception research</p>
      </div>

      <div className="mitm-analysis__notice">
        <Shield size={16} />
        <div>
          <strong>Authorized Research Environment Only.</strong> This interface monitors an authorized
          Kali Linux proxy operating within the isolated lab network. No real-world traffic is intercepted.
          Proxy status below reflects live backend integration state.
        </div>
      </div>

      {/* Proxy Status */}
      <section>
        <h3 className="section-title">Proxy Status</h3>
        <div className="mitm-analysis__metrics">
          <MetricCard icon={Server}   label="Proxy Status" value="Unknown" color="yellow" sub="Requires /api/proxy/status endpoint" />
          <MetricCard icon={Eye}      label="Active Mode"  value="—"       color="accent" sub="Pending backend integration" />
          <MetricCard icon={Shield}   label="Requests Monitored" value="—" color="purple" sub="Pending backend integration" />
          <MetricCard icon={Lock}     label="TLS Intercept" value="—"      color="yellow" sub="Requires lab CA configuration" />
        </div>
      </section>

      {/* Backend integration placeholder */}
      <Card
        title="Proxy Status Integration"
        badge={<span className="placeholder-badge">Integration Placeholder</span>}
      >
        <div className="mitm-analysis__placeholder">
          <ShieldOff size={32} className="placeholder-icon" />
          <p>Live proxy status requires the backend <code>/api/proxy/status</code> endpoint.</p>
          <p>Once available, this panel will display:</p>
          <ul>
            <li>Current proxy mode (reverse / transparent)</li>
            <li>Proxy uptime and connection count</li>
            <li>TLS certificate chain status</li>
            <li>Monitored request queue size</li>
          </ul>
        </div>
      </Card>

      {/* Proxy Modes */}
      <section>
        <h3 className="section-title">Experimental Proxy Modes</h3>
        <div className="mitm-analysis__modes">
          {PROXY_MODES.map(mode => (
            <Card
              key={mode.id}
              title={mode.title}
              badge={<StatusBadge status="warning" label={mode.status} />}
            >
              <div className="mode-card">
                <mode.icon size={32} className={`mode-card__icon mode-card__icon--${mode.color}`} />
                <p className="mode-card__description">{mode.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* HTTP vs HTTPS Comparison */}
      <Card title="HTTP vs HTTPS — Interception Comparison">
        <div className="comparison-table-wrap">
          <table className="comparison-table" aria-label="HTTP vs HTTPS comparison">
            <thead>
              <tr>
                <th>Aspect</th>
                <th><Unlock size={12} style={{verticalAlign:'middle', marginRight:4}} />HTTP</th>
                <th><Lock size={12} style={{verticalAlign:'middle', marginRight:4}} />HTTPS</th>
              </tr>
            </thead>
            <tbody>
              {TLS_COMPARISON.map(row => (
                <tr key={row.aspect}>
                  <td className="comparison-table__aspect">{row.aspect}</td>
                  <td className="comparison-table__http">{row.http}</td>
                  <td className="comparison-table__https">{row.https}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
