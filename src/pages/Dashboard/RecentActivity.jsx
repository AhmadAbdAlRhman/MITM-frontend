import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTimestamp, statusColor } from '../../utils/format';

export default function RecentActivity({ rows, loading, error, onRetry }) {
  return (
    <Card title="Recent Activity" actions={<Link to="/traffic">View all traffic</Link>}>
      {loading && <LoadingSpinner label="Loading activity..." />}
      {error && <ErrorAlert title="Could not load activity" message={error} onRetry={onRetry} />}
      {error && rows?.length > 0 && <p className="dashboard__stale">Last received before the connection failed</p>}
      {rows?.length === 0 && !error && <p className="dashboard__empty">No traffic recorded yet</p>}
      {rows?.length > 0 && (
        <ul className="activity-list">
          {rows.map(row => (
            <li key={row.requestId} className="activity-item">
              <span className={`method-tag method-tag--${String(row.method).toLowerCase()}`}>{row.method}</span>
              <span className="activity-item__path" title={row.path}>{row.path}</span>
              <span className={`status-code status-code--${statusColor(row.status)}`}>{row.status}</span>
              <span className="activity-item__time">{formatTimestamp(row.timestamp)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="dashboard__note">Backend traffic log, which includes this dashboard's own health checks. Proxy status changes and TLS validation events are not available from the backend yet.</p>
    </Card>
  );
}
