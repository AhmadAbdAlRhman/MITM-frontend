import { useState } from 'react';
import { RefreshCw, Filter } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { formatBytes, formatTimestamp, statusColor } from '../../utils/format';
import './TrafficMonitor.css';

// Demo traffic rows — clearly labeled as synthetic lab data
const DEMO_ROWS = [
  { id: 1, ts: new Date(Date.now()-10000).toISOString(), method:'GET',  url:'http://192.168.56.30:8080/api/health', status:200, reqSize:120,  resSize:148,  protocol:'HTTP/1.1', source:'Lab Client' },
  { id: 2, ts: new Date(Date.now()-25000).toISOString(), method:'POST', url:'http://192.168.56.30:8080/api/login',  status:401, reqSize:342,  resSize:88,   protocol:'HTTP/1.1', source:'Lab Client' },
  { id: 3, ts: new Date(Date.now()-40000).toISOString(), method:'GET',  url:'https://192.168.56.30:8443/api/data',  status:200, reqSize:98,   resSize:2048, protocol:'HTTP/2',   source:'Lab Client' },
  { id: 4, ts: new Date(Date.now()-55000).toISOString(), method:'GET',  url:'http://192.168.56.30:8080/api/users',  status:403, reqSize:110,  resSize:72,   protocol:'HTTP/1.1', source:'Lab Script' },
];

export default function TrafficMonitor() {
  const [filterMethod, setFilterMethod] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selected, setSelected]         = useState(null);

  const filtered = DEMO_ROWS
    .filter(r => filterMethod === 'ALL' || r.method === filterMethod)
    .filter(r => {
      if (filterStatus === 'ALL') return true;
      if (filterStatus === '2xx') return r.status >= 200 && r.status < 300;
      if (filterStatus === '4xx') return r.status >= 400 && r.status < 500;
      if (filterStatus === '5xx') return r.status >= 500;
      return true;
    });

  return (
    <div className="traffic-monitor">
      <div className="page-header">
        <h2 className="page-title">Traffic Monitor</h2>
        <p className="page-subtitle">
          Captured traffic from the authorized laboratory proxy.
          <span className="demo-badge" style={{ marginLeft: 8 }}>Demo Data</span>
        </p>
      </div>

      <div className="traffic-monitor__notice">
        <strong>Integration Status:</strong> Live traffic capture requires the authorized Kali proxy
        to be running and the backend <code>/api/traffic</code> endpoint to be available.
        The table below shows synthetic lab data for UI demonstration only.
      </div>

      {/* Filters */}
      <Card title="Filters">
        <div className="traffic-monitor__filters">
          <div className="filter-group">
            <label className="filter-label">Method</label>
            <div className="filter-buttons">
              {['ALL','GET','POST','PUT','DELETE'].map(m => (
                <button
                  key={m}
                  className={`filter-btn ${filterMethod === m ? 'filter-btn--active' : ''}`}
                  onClick={() => setFilterMethod(m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <label className="filter-label">Status</label>
            <div className="filter-buttons">
              {['ALL','2xx','4xx','5xx'].map(s => (
                <button
                  key={s}
                  className={`filter-btn ${filterStatus === s ? 'filter-btn--active' : ''}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <Button icon={RefreshCw} variant="secondary" size="sm">
            Refresh
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card title={`Requests (${filtered.length})`}>
        <div className="traffic-table-wrap">
          <table className="traffic-table" aria-label="Traffic log">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Method</th>
                <th>URL</th>
                <th>Status</th>
                <th>Req Size</th>
                <th>Res Size</th>
                <th>Protocol</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(row => (
                <tr
                  key={row.id}
                  className={`traffic-row ${selected?.id === row.id ? 'traffic-row--selected' : ''}`}
                  onClick={() => setSelected(selected?.id === row.id ? null : row)}
                >
                  <td className="font-mono text-secondary" style={{fontSize:11}}>{formatTimestamp(row.ts)}</td>
                  <td><span className={`method-tag method-tag--${row.method.toLowerCase()}`}>{row.method}</span></td>
                  <td className="font-mono" style={{fontSize:11, maxWidth:280, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{row.url}</td>
                  <td><span className={`status-code status-code--${statusColor(row.status)}`}>{row.status}</span></td>
                  <td className="font-mono text-secondary" style={{fontSize:11}}>{formatBytes(row.reqSize)}</td>
                  <td className="font-mono text-secondary" style={{fontSize:11}}>{formatBytes(row.resSize)}</td>
                  <td className="font-mono text-secondary" style={{fontSize:11}}>{row.protocol}</td>
                  <td className="text-secondary" style={{fontSize:11}}>{row.source}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="traffic-empty">No matching requests</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Row Detail */}
      {selected && (
        <Card title="Request Detail" actions={<Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Close</Button>}>
          <pre className="code-block">{JSON.stringify(selected, null, 2)}</pre>
        </Card>
      )}
    </div>
  );
}
