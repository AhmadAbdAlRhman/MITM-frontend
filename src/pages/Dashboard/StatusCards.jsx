import { Server, Database, Shield, Lock, Activity, FlaskConical } from 'lucide-react';
import MetricCard from '../../components/common/MetricCard';
import { backendState, databaseState } from './labStatus';
import evidence from '../../data/experimentEvidence.json';
import { EXPERIMENTS } from '../../config/lab';
import { validRecords, latestRecord } from '../../utils/evidence';
import { formatTimestamp } from '../../utils/format';

const OUTCOME_COLOR = { 'as-expected': 'green', 'not-as-expected': 'red' };

function requestsState({ total, loading, error }) {
  if (!error && typeof total === 'number') return { value: total, color: 'accent', sub: 'Backend records currently retained' };
  return { value: 'Unknown', color: 'yellow', sub: loading ? 'Loading…' : 'Traffic API unavailable' };
}

function experimentState() {
  const record = latestRecord(validRecords(evidence));
  if (!record) return { value: 'Not recorded', color: 'yellow', sub: 'No experiment evidence yet' };
  return {
    value: EXPERIMENTS.find(e => e.id === record.experimentId).name,
    color: OUTCOME_COLOR[record.outcome] ?? 'accent',
    sub: (
      <>
        {record.actualResult}
        <br />
        {formatTimestamp(record.completedAt)} · Manually recorded
      </>
    ),
  };
}

export default function StatusCards({ health, requests }) {
  const noSource = (sub) => ({ value: 'Unknown', color: 'yellow', sub });
  const cards = [
    { title: 'Backend Status',    icon: Server,       ...backendState(health) },
    { title: 'Database Status',   icon: Database,     ...databaseState(health) },
    { title: 'Kali Proxy Status', icon: Shield,       ...noSource('No backend health check yet') },
    { title: 'TLS Status',        icon: Lock,         ...noSource('No live certificate check yet') },
    { title: 'Total Requests',    icon: Activity,     ...requestsState(requests) },
    { title: 'Latest Experiment', icon: FlaskConical, ...experimentState() },
  ];

  return (
    <div className="status-cards">
      {cards.map(({ title, ...card }) => (
        <div key={title} role="group" aria-label={title} className="status-cards__item">
          <MetricCard label={title} {...card} />
        </div>
      ))}
    </div>
  );
}
