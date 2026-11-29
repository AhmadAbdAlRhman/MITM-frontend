import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import TrafficStats from './TrafficStats';
import { fetchTraffic, fetchTrafficStats } from '../../api/services/trafficService';
import { usePolling } from '../../hooks/usePolling';
import { formatBytes, formatDuration, formatTimestamp, statusColor } from '../../utils/format';
import './TrafficMonitor.css';

const PAGE_SIZE = 20;
const COLUMNS = ['Timestamp', 'Method', 'Path', 'Status', 'Duration', 'Source IP', 'Req Size', 'Res Size', 'Source', 'Proxy Mode'];

const matchesStatus = (status, filter) =>
  filter === 'ALL' || Math.floor(status / 100) === Number(filter[0]);

export default function TrafficMonitor({ refreshMs = 4000 }) {
  const [page, setPage]                 = useState(0);
  const [filterMethod, setFilterMethod] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selected, setSelected]         = useState(null);

  const loadPage = useCallback(
    () => fetchTraffic({ limit: PAGE_SIZE, offset: page * PAGE_SIZE }),
    [page]
  );
  const traffic = usePolling(loadPage, refreshMs);
  const stats = usePolling(fetchTrafficStats, refreshMs);

  const rows = traffic.data?.data ?? [];
  const total = traffic.data?.pagination?.total ?? null;
  const totalPages = total === null ? null : Math.max(1, Math.ceil(total / PAGE_SIZE));

  // The log can shrink (e.g. backend restart) while we are on a later page.
  useEffect(() => {
    if (totalPages !== null && page >= totalPages) setPage(totalPages - 1);
  }, [page, totalPages]);

  const filtered = rows
    .filter(r => filterMethod === 'ALL' || r.method === filterMethod)
    .filter(r => matchesStatus(r.status, filterStatus));

  const goToPage = (next) => {
    setSelected(null);
    setPage(next);
  };

  const refresh = () => {
    traffic.refresh();
    stats.refresh();
  };

  return (
    <div className="traffic-monitor">
      <div className="page-header">
        <h2 className="page-title">Traffic Monitor</h2>
        <p className="page-subtitle">
          Requests recorded by the lab backend. Refreshes every {refreshMs / 1000}s
          {traffic.updatedAt && ` · Last updated ${traffic.updatedAt.toLocaleTimeString('en-US', { hour12: false })}`}
        </p>
      </div>

      <TrafficStats data={stats.data} loading={stats.loading} error={stats.error} onRetry={stats.refresh} />

      {/* Filters */}
      <Card title="Filters" subtitle="Applied to the records on the current page only">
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
              {['ALL','2xx','3xx','4xx','5xx'].map(s => (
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
          <Button icon={RefreshCw} variant="secondary" size="sm" onClick={refresh}>
            Refresh
          </Button>
        </div>
      </Card>

      {traffic.error && (
        <ErrorAlert
          title={traffic.data ? 'Refresh failed — showing the last received records' : 'Could not load traffic'}
          message={traffic.error}
          onRetry={traffic.refresh}
        />
      )}

      {/* Table */}
      <Card title={`Requests (${total ?? '—'})`}>
        {traffic.loading && <LoadingSpinner label="Loading traffic..." />}
        {traffic.data && (
          <div className="traffic-table-wrap">
            <table className="traffic-table" aria-label="Traffic log">
              <thead>
                <tr>{COLUMNS.map(c => <th key={c}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.map(row => (
                  <tr
                    key={row.requestId}
                    className={`traffic-row ${selected?.requestId === row.requestId ? 'traffic-row--selected' : ''}`}
                    onClick={() => setSelected(selected?.requestId === row.requestId ? null : row)}
                  >
                    <td className="traffic-cell--mono">{formatTimestamp(row.timestamp)}</td>
                    <td><span className={`method-tag method-tag--${row.method.toLowerCase()}`}>{row.method}</span></td>
                    <td className="traffic-cell--path" title={row.path}>{row.path}</td>
                    <td>
                      <span className={`status-code status-code--${statusColor(row.status)}`}>{row.status}</span>
                      {row.aborted && <span className="traffic-aborted">aborted</span>}
                    </td>
                    <td className="traffic-cell--mono">{formatDuration(row.durationMs)}</td>
                    <td className="traffic-cell--mono">{row.sourceIp ?? '—'}</td>
                    <td className="traffic-cell--mono">{row.requestSizeBytes == null ? '—' : formatBytes(row.requestSizeBytes)}</td>
                    <td className="traffic-cell--mono">{row.responseSizeBytes == null ? '—' : formatBytes(row.responseSizeBytes)}</td>
                    <td className="traffic-cell--mono">{row.source ?? '—'}</td>
                    <td className="traffic-cell--mono">{row.proxyMode ?? '—'}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length} className="traffic-empty">
                      {rows.length === 0 ? 'No traffic recorded yet' : 'No matching requests on this page'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="traffic-pagination">
          <Button size="sm" variant="secondary" onClick={() => goToPage(page - 1)} disabled={page === 0}>
            Previous
          </Button>
          <span>Page {page + 1} of {totalPages ?? '—'}</span>
          <Button size="sm" variant="secondary" onClick={() => goToPage(page + 1)} disabled={totalPages === null || page + 1 >= totalPages}>
            Next
          </Button>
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
