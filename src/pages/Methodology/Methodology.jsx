import { BookOpen, Target, Cpu, Layers, AlertOctagon, ShieldCheck, BarChart2 } from 'lucide-react';
import Card from '../../components/common/Card';
import './Methodology.css';

const sections = [
  {
    id: 'objectives',
    icon: Target,
    title: 'Research Objectives',
    content: [
      'Demonstrate data leakage risks in unencrypted HTTP communications within a controlled laboratory environment.',
      'Compare the effectiveness of HTTP versus HTTPS against man-in-the-middle interception.',
      'Evaluate the impact of different proxy configurations (Reverse Proxy, Transparent Proxy) on data exposure.',
      'Develop detection and mitigation strategies for sensitive data leakage in API communications.',
      'Provide educational reference implementation for cybersecurity researchers and students.',
    ],
  },
  {
    id: 'architecture',
    icon: Cpu,
    title: 'Laboratory Architecture',
    content: [
      'Target Backend: Node.js/Express REST API on Ubuntu Server (192.168.56.30:8080) — the system under study.',
      'Research Frontend: React/Vite dashboard on the researcher\'s workstation for traffic observation.',
      'Lab Proxy: Kali Linux system running mitmproxy, Burp Suite, or custom proxy (192.168.56.10).',
      'Network: Isolated VirtualBox host-only network (192.168.56.0/24) — no internet exposure.',
      'Certificates: Lab CA authority for HTTPS interception experiments.',
    ],
  },
  {
    id: 'setup',
    icon: Layers,
    title: 'Experimental Setup',
    content: [
      'All experiments occur within the isolated 192.168.56.0/24 network segment.',
      'Direct Mode: Frontend communicates directly with backend, no proxy involvement.',
      'Reverse Proxy Mode: Kali proxy configured as explicit reverse proxy; all requests forwarded through it.',
      'Transparent Proxy Mode: iptables/nftables rules redirect port 80/8080 traffic through Kali proxy transparently.',
      'HTTPS experiments require the lab CA certificate to be installed in the researcher\'s browser or test client.',
      'Each experiment is logged with timestamp, proxy mode, protocol, and leakage findings.',
    ],
  },
  {
    id: 'attacks',
    icon: AlertOctagon,
    title: 'Attack Scenarios',
    content: [
      'Scenario 1 — Credential Interception: HTTP login requests expose username/password in plaintext.',
      'Scenario 2 — Session Hijacking: Unencrypted session tokens captured and replayed.',
      'Scenario 3 — API Key Exposure: REST API keys transmitted in HTTP headers without encryption.',
      'Scenario 4 — PII Leakage: User profile data (email, credit card) sent over HTTP without TLS.',
      'Scenario 5 — HTTPS Downgrade: Transparent proxy attempts SSL stripping to downgrade HTTPS to HTTP.',
      'All scenarios use synthetic/lab-generated data. No real credentials or PII are used.',
    ],
  },
  {
    id: 'defenses',
    icon: ShieldCheck,
    title: 'Defensive Mechanisms',
    content: [
      'TLS/HTTPS: Encrypts data in transit, preventing trivial interception.',
      'HSTS (HTTP Strict Transport Security): Forces HTTPS and prevents downgrade attacks.',
      'Certificate Pinning: Prevents MITM even with rogue CA certificates.',
      'Token Expiry & Rotation: Limits the window for replayed captured tokens.',
      'Sensitive Data Minimization: Avoid transmitting sensitive fields unless strictly necessary.',
      'API Rate Limiting: Reduces attacker\'s ability to enumerate endpoints.',
    ],
  },
  {
    id: 'metrics',
    icon: BarChart2,
    title: 'Evaluation Metrics',
    content: [
      'Leakage Rate: Percentage of sensitive fields exposed per experiment scenario.',
      'Detection Rate: Whether the client or backend can detect proxy interception.',
      'Interception Complexity: Setup effort required to capture traffic in each mode.',
      'Mitigation Effectiveness: Reduction in exposed fields after applying defenses.',
      'Time to Intercept: Latency introduced by proxy for each mode.',
      'False Positive Rate: Sensitive pattern detection accuracy in the analysis tool.',
    ],
  },
];

export default function Methodology() {
  return (
    <div className="methodology">
      <div className="page-header">
        <h2 className="page-title">Research Methodology</h2>
        <p className="page-subtitle">Scientific framework and architecture of the DataLeak Impact Lab research</p>
      </div>

      <div className="methodology__notice">
        <BookOpen size={15} />
        This documentation describes an authorized cybersecurity research project operating in an
        isolated laboratory environment. All experiments use synthetic data. No real users,
        credentials, or production systems are targeted.
      </div>

      <div className="methodology__sections">
        {sections.map(section => (
          <Card key={section.id} title={section.title}>
            <div className="methodology__section-body">
              <section.icon size={28} className="methodology__section-icon" />
              <ul className="methodology__list">
                {section.content.map((item, i) => (
                  <li key={i} className="methodology__list-item">{item}</li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Network Diagram" subtitle="Simplified lab topology">
        <div className="methodology__diagram">
          <div className="diagram-box diagram-box--blue">
            <span>Researcher Workstation</span>
            <small>React Dashboard</small>
          </div>
          <div className="diagram-arrow">→</div>
          <div className="diagram-box diagram-box--red">
            <span>Kali Linux Proxy</span>
            <small>192.168.56.10</small>
          </div>
          <div className="diagram-arrow">→</div>
          <div className="diagram-box diagram-box--green">
            <span>Ubuntu Backend</span>
            <small>192.168.56.30:8080</small>
          </div>
        </div>
        <p className="methodology__diagram-note">
          In Direct Mode, the proxy is bypassed. In Reverse/Transparent Proxy Mode,
          all traffic passes through the Kali system before reaching the backend.
        </p>
      </Card>
    </div>
  );
}
