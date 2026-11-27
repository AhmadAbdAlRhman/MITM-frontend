import { useState } from 'react';
import { Download, BarChart2, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { exportJSON, exportCSV } from '../../utils/exportData';
import './Experiments.css';

// Demo experiment data — clearly labeled
const DEMO_EXPERIMENTS = [
  {
    id: 'EXP-001',
    name: 'HTTP Direct — Login Payload',
    date: '2026-11-20',
    mode: 'Direct',
    protocol: 'HTTP',
    status: 200,
    dataLeaked: true,
    sensitiveFields: ['password', 'email'],
    intercepted: false,
    notes: 'Demo data only',
  },
  {
    id: 'EXP-002',
    name: 'HTTP Reverse Proxy — Login Payload',
    date: '2026-11-21',
    mode: 'Reverse Proxy',
    protocol: 'HTTP',
    status: 200,
    dataLeaked: true,
    sensitiveFields: ['password', 'email', 'credit_card'],
    intercepted: true,
    notes: 'Demo data only',
  },
  {
    id: 'EXP-003',
    name: 'HTTPS Direct — Login Payload',
    date: '2026-11-22',
    mode: 'Direct',
    protocol: 'HTTPS',
    status: 200,
    dataLeaked: false,
    sensitiveFields: [],
    intercepted: false,
    notes: 'Demo data only',
  },
  {
    id: 'EXP-004',
    name: 'HTTPS Transparent Proxy — Login Payload',
    date: '2026-11-23',
    mode: 'Transparent Proxy',
    protocol: 'HTTPS',
    status: 200,
    dataLeaked: true,
    sensitiveFields: ['password'],
    intercepted: true,
    notes: 'Demo — requires lab CA on client',
  },
];

const COMPARISON_DATA = [
  { name: 'HTTP Direct',       leaked: 2, intercepted: 0 },
  { name: 'HTTP Rev. Proxy',   leaked: 3, intercepted: 3 },
  { name: 'HTTPS Direct',      leaked: 0, intercepted: 0 },
  { name: 'HTTPS Trans. Proxy', leaked: 1, intercepted: 1 },
];

const RADAR_DATA = [
  { metric: 'Data Leakage',    'HTTP': 90, 'HTTPS': 20 },
  { metric: 'Interception',    'HTTP': 95, 'HTTPS': 30 },
  { metric: 'Detectability',   'HTTP': 20, 'HTTPS': 60 },
  { metric: 'Setup Complexity','HTTP': 10, 'HTTPS': 70 },
  { metric: 'Attack Surface',  'HTTP': 85, 'HTTPS': 40 },
];

const CSV_HEADERS = ['id','name','date','mode','protocol','status','dataLeaked','intercepted'];

export default function Experiments() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="experiments">
      <div className="page-header">
        <h2 className="page-title">Experiment Results</h2>
        <p className="page-subtitle">
          Laboratory experiment history and protocol comparison analysis.
          <span className="demo-badge" style={{ marginLeft: 8 }}>Demo Data</span>
        </p>
      </div>

      {/* Export controls */}
      <div className="experiments__toolbar">
        <Button
          icon={Download}
          variant="secondary"
          size="sm"
          onClick={() => exportJSON(DEMO_EXPERIMENTS, 'experiments.json')}
        >
          Export JSON
        </Button>
        <Button
          icon={Download}
          variant="secondary"
          size="sm"
          onClick={() => exportCSV(DEMO_EXPERIMENTS, CSV_HEADERS, 'experiments.csv')}
        >
          Export CSV
        </Button>
      </div>

      {/* Comparison Chart */}
      <Card
        title="Protocol Comparison"
        subtitle="Leakage vs Interception across proxy modes"
        badge={<span className="demo-badge">Demo Data</span>}
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={COMPARISON_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
            <XAxis dataKey="name" tick={{ fill: '#8899bb', fontSize: 11 }} />
            <YAxis tick={{ fill: '#8899bb', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#131c2e', border: '1px solid #1e2d45', borderRadius: 8, color: '#e8eaf6' }} />
            <Legend wrapperStyle={{ color: '#8899bb', fontSize: 12 }} />
            <Bar dataKey="leaked"      name="Fields Leaked"    fill="#ff4757" radius={[4,4,0,0]} />
            <Bar dataKey="intercepted" name="Fields Intercepted" fill="#00d4ff" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Radar */}
      <Card
        title="HTTP vs HTTPS Risk Profile"
        badge={<span className="demo-badge">Demo Data</span>}
      >
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={RADAR_DATA}>
            <PolarGrid stroke="#1e2d45" />
            <PolarAngleAxis dataKey="metric" tick={{ fill: '#8899bb', fontSize: 11 }} />
            <PolarRadiusAxis tick={{ fill: '#8899bb', fontSize: 10 }} domain={[0,100]} />
            <Radar name="HTTP"  dataKey="HTTP"  stroke="#ff4757" fill="#ff4757" fillOpacity={0.2} />
            <Radar name="HTTPS" dataKey="HTTPS" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} />
            <Legend wrapperStyle={{ color: '#8899bb', fontSize: 12 }} />
            <Tooltip contentStyle={{ background: '#131c2e', border: '1px solid #1e2d45', borderRadius: 8, color: '#e8eaf6' }} />
          </RadarChart>
        </ResponsiveContainer>
      </Card>

      {/* Experiment table */}
      <Card title="Experiment History">
        <div className="experiments-table-wrap">
          <table className="experiments-table" aria-label="Experiment history">
            <thead>
              <tr>
                <th>ID</th>
                <th>Experiment</th>
                <th>Date</th>
                <th>Mode</th>
                <th>Protocol</th>
                <th>Data Leaked</th>
                <th>Intercepted</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_EXPERIMENTS.map(exp => (
                <tr
                  key={exp.id}
                  className={`exp-row ${selected?.id === exp.id ? 'exp-row--selected' : ''}`}
                  onClick={() => setSelected(selected?.id === exp.id ? null : exp)}
                >
                  <td className="font-mono text-muted" style={{fontSize:11}}>{exp.id}</td>
                  <td style={{fontSize:12}}>{exp.name}</td>
                  <td className="text-muted" style={{fontSize:11}}>{exp.date}</td>
                  <td><span className="mode-pill">{exp.mode}</span></td>
                  <td><span className={`protocol-pill protocol-pill--${exp.protocol.toLowerCase()}`}>{exp.protocol}</span></td>
                  <td><span className={exp.dataLeaked ? 'text-red' : 'text-green'}>{exp.dataLeaked ? 'Yes' : 'No'}</span></td>
                  <td><span className={exp.intercepted ? 'text-red' : 'text-green'}>{exp.intercepted ? 'Yes' : 'No'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {selected && (
        <Card
          title={`Detail — ${selected.id}`}
          actions={<Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Close</Button>}
        >
          <pre className="code-block">{JSON.stringify(selected, null, 2)}</pre>
        </Card>
      )}
    </div>
  );
}
