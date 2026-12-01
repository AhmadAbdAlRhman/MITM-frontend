import Card from '../../components/common/Card';
import NetworkPath from '../../components/lab/NetworkPath';
import StatusCards from './StatusCards';
import { databaseState } from './labStatus';
import RecentActivity from './RecentActivity';
import QuickActions from './QuickActions';
import { fetchTraffic } from '../../api/services/trafficService';
import { usePolling } from '../../hooks/usePolling';
import { THESIS_TITLE } from '../../config/lab';
import './Dashboard.css';

const loadRecent = () => fetchTraffic({ limit: 5, offset: 0, source: 'backend' });

export default function Dashboard({ healthStatus, loading, error }) {
  const health = { healthStatus, loading, error };
  const traffic = usePolling(loadRecent, 5000);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h2 className="page-title">Security Overview</h2>
        <p className="page-subtitle">{THESIS_TITLE}</p>
      </div>

      <section>
        <h3 className="section-title">Laboratory Status</h3>
        <StatusCards
          health={health}
          requests={{ total: traffic.data?.pagination?.total, loading: traffic.loading, error: traffic.error }}
        />
      </section>

      <Card title="Network Overview" subtitle="Path used in the TLS experiment">
        <NetworkPath databaseStatus={databaseState(health).value} />
        <p className="dashboard__note">
          Network protocols reflect the TLS experiment design. This dashboard itself connects to the backend
          directly over HTTP.
        </p>
      </Card>

      <div className="dashboard__bottom">
        <RecentActivity
          rows={traffic.data?.data}
          loading={traffic.loading}
          error={traffic.error}
          onRetry={traffic.refresh}
        />
        <QuickActions />
      </div>
    </div>
  );
}
